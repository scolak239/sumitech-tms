import "server-only";

import { createHmac } from "node:crypto";
import { betterAuth } from "better-auth";
import { emailOTP } from "better-auth/plugins/email-otp";
import type { Pool, PoolClient } from "pg";
import { assertLocalDatabaseTarget, localTargetQuery, openLocalDatabasePool } from "../db/connection";
import { isSyntheticEmail, writeLocalCode } from "./local-mail";

export const minPasswordLength = 15;
export const maxPasswordLength = 128;
export const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const day = 86_400;

function createAuthRuntime(origin: string, secret: string) {
  const pool = openLocalDatabasePool("auth");
  // A reset can arrive while code delivery and another credential request hold both clients.
  const locks = openLocalDatabasePool("auth", 2, 15_000);
  const digest = (purpose: string, value: string) =>
    createHmac("sha256", secret).update(purpose).update("\0").update(value).digest("hex");
  const auth = betterAuth({
    appName: "SumiTech TMS",
    baseURL: origin,
    secret,
    database: pool,
    user: { modelName: "users" },
    account: { modelName: "accounts", accountLinking: { enabled: false } },
    session: {
      modelName: "sessions",
      expiresIn: 7 * day,
      disableSessionRefresh: true,
      cookieCache: { enabled: false },
    },
    verification: { modelName: "verifications", storeIdentifier: "hashed" },
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      requireEmailVerification: true,
      revokeSessionsOnPasswordReset: true,
      minPasswordLength,
      maxPasswordLength,
    },
    rateLimit: { enabled: false }, // The bounded HTTP routes enforce shared PostgreSQL limits.
    databaseHooks: {
      session: {
        create: {
          async before(session) {
            const result = await pool.query(`
              select id from sumitech_auth.users where id = $1 and "emailVerified" and disabled_at is null
            `, [session.userId]);
            if (!result.rowCount) return false;
          },
        },
      },
    },
    logger: { disabled: true },
    telemetry: { enabled: false },
    trustedOrigins: [origin],
    advanced: {
      cookiePrefix: "sumitech",
      useSecureCookies: new URL(origin).protocol === "https:",
      defaultCookieAttributes: { httpOnly: true, sameSite: "lax", path: "/" },
      database: { generateId: "uuid" },
      ipAddress: { disableIpTracking: true },
    },
    plugins: [emailOTP({
      otpLength: 8,
      expiresIn: 10 * 60,
      allowedAttempts: 5,
      disableSignUp: true,
      storeOTP: { hash: async (code) => digest("email-code", code) },
      async sendVerificationOTP({ email, otp, type }) {
        if (type !== "email-verification" && type !== "forget-password") return;
        if (!isSyntheticEmail(email)) return;
        const account = await pool.query("select id from sumitech_auth.users where email = $1 and disabled_at is null", [email]);
        if (account.rowCount) await writeLocalCode(email, type, otp);
      },
    })],
  });
  return { auth, pool, locks, digest, origin };
}

type AuthRuntime = ReturnType<typeof createAuthRuntime>;
let runtime: AuthRuntime | undefined;

export function getAuthRuntime() {
  const origin = URL.parse(process.env.SUMITECH_AUTH_ORIGIN ?? "");
  const secret = process.env.SUMITECH_AUTH_SECRET;
  if (process.env.NODE_ENV !== "development" || process.env.SUMITECH_AUTH_MODE !== "local-synthetic"
    || !origin || origin.origin !== process.env.SUMITECH_AUTH_ORIGIN || origin.hostname !== "localhost"
    || origin.protocol !== "http:" || !origin.port || !secret || !/^[0-9a-f]{64}$/.test(secret)) {
    return null;
  }
  return runtime ??= createAuthRuntime(origin.origin, secret);
}

export async function verifyAuthDatabase(pool: Pool) {
  const result = await pool.query(localTargetQuery);
  assertLocalDatabaseTarget("auth", result.rows[0]);
}

export async function withAuthTransaction<T>(pool: Pool, work: (client: PoolClient) => Promise<T>) {
  const client = await pool.connect();
  let discard = false;
  try {
    await client.query("begin");
    const result = await client.query(localTargetQuery);
    assertLocalDatabaseTarget("auth", result.rows[0]);
    const value = await work(client);
    const commit = await client.query("commit");
    if (commit.command !== "COMMIT") throw new Error("Authentication transaction rolled back.");
    return value;
  } catch (error) {
    try { await client.query("rollback"); } catch { discard = true; }
    throw error;
  } finally {
    client.release(discard);
  }
}

export type { AuthRuntime };
