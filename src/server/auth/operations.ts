import "server-only";

import { createHash, randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { after } from "next/server";
import { getActiveIdentity } from "./identity";
import { isSyntheticEmail } from "./local-mail";
import {
  getAuthRuntime, maxPasswordLength, minPasswordLength, type AuthRuntime,
  uuid, verifyAuthDatabase, withAuthTransaction,
} from "./runtime";

type Input = Record<string, unknown>;
const tokenPattern = /^[A-Za-z0-9_-]{43}$/;
const codePattern = /^\d{8}$/;
const genericLogin = "The email or password was not accepted. An account must be verified before signing in.";
const unavailable = "Account services are temporarily unavailable. Try again later.";
const invalidCode = "This code is invalid, expired, or already used. Request a new code.";
const operations = new Set([
  "login", "logout", "send-reset", "reset", "send-verification", "verify",
  "inspect-invitation", "accept-invitation", "revoke-session", "revoke-all",
]);

function reply(status: number, data: object, cookies: string[] = []) {
  const headers = new Headers({ "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
  if (status === 429) headers.set("Retry-After", "900");
  for (const cookie of cookies) headers.append("Set-Cookie", cookie);
  return Response.json(data, { status, headers });
}

function problem(status: number, message: string, field?: string) {
  return reply(status, { message, field });
}

async function readInput(request: Request): Promise<Input | null> {
  if (request.headers.get("content-type")?.split(";", 1)[0].trim() !== "application/json" || !request.body) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let source = "";
  try {
    for (let result = await reader.read(); !result.done; result = await reader.read()) {
      length += result.value.byteLength;
      if (length > 4096) {
        await reader.cancel();
        return null;
      }
      source += decoder.decode(result.value, { stream: true });
    }
    const data: unknown = JSON.parse(source + decoder.decode());
    return data && typeof data === "object" && !Array.isArray(data) ? data as Input : null;
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

async function audit(runtime: AuthRuntime, action: string, outcome: "denied" | "accepted") {
  await runtime.pool.query(`
    insert into sumitech_auth.audit_events (actor_kind, action, outcome, source)
    values ('anonymous', $1, $2, 'web')
  `, [action, outcome]);
}

async function enforceLimit(runtime: AuthRuntime, operation: string, email: string) {
  return withAuthTransaction(runtime.pool, async (db) => {
    const global = await db.query<{ hit_count: number }>(`
      insert into sumitech_auth.rate_buckets (key, hit_count, expires_at)
      values ('all', 1, statement_timestamp() + interval '1 minute')
      on conflict (key) do update set
        hit_count = case when rate_buckets.expires_at <= statement_timestamp() then 1 else least(rate_buckets.hit_count + 1, 122) end,
        expires_at = case when rate_buckets.expires_at <= statement_timestamp() then excluded.expires_at else rate_buckets.expires_at end
      returning hit_count
    `);
    if (global.rows[0].hit_count > 120) return global.rows[0].hit_count === 121 ? "newly-limited" : "limited";
    if (global.rows[0].hit_count === 1) {
      await db.query("delete from sumitech_auth.rate_buckets where expires_at < statement_timestamp() - interval '1 day'");
    }
    if (!email) return "allowed";

    const key = runtime.digest("rate", operation + "\0" + email);
    const limit = operation === "send-reset" || operation === "send-verification" ? 3 : 6;
    const previous = await db.query<{ expired: boolean; blocked: boolean }>(`
      select expires_at <= statement_timestamp() as expired, hit_count > $2 as blocked
      from sumitech_auth.rate_buckets where key = $1 for update
    `, [key, limit]);
    const next = await db.query<{ hit_count: number }>(`
      insert into sumitech_auth.rate_buckets (key, hit_count, expires_at)
      values ($1, 1, statement_timestamp() + interval '15 minutes')
      on conflict (key) do update set
        hit_count = case when rate_buckets.expires_at <= statement_timestamp() then 1 else least(rate_buckets.hit_count + 1, $2 + 2) end,
        expires_at = case when rate_buckets.expires_at <= statement_timestamp() then excluded.expires_at else rate_buckets.expires_at end
      returning hit_count
    `, [key, limit]);
    const count = next.rows[0].hit_count;
    const event = operation === "login"
      ? count === limit + 1 ? "account_locked" : previous.rows[0]?.expired && previous.rows[0].blocked ? "account_unlocked" : null
      : null;
    if (event) {
      await db.query(`
        insert into sumitech_auth.audit_events (actor_kind, action, outcome, source)
        values ('system', $1, $2, 'web')
      `, [event, event === "account_locked" ? "denied" : "success"]);
    }
    return count <= limit ? "allowed" : count === limit + 1 ? "newly-limited" : "limited";
  });
}

function libraryRequest(runtime: AuthRuntime, path: string, data: Input, cookies?: string) {
  const headers = new Headers({ origin: runtime.origin, "Content-Type": "application/json" });
  if (cookies) headers.set("cookie", cookies);
  return runtime.auth.handler(new Request(runtime.origin + "/api/auth/" + path, {
    method: "POST", headers, body: JSON.stringify(data),
  }));
}

async function withCredentialLock<T>(runtime: AuthRuntime, email: string, work: () => Promise<T>) {
  // Use a separate bounded pool because Better Auth checks out its own transaction client.
  return withAuthTransaction(runtime.locks, async (db) => {
    await db.query("select pg_advisory_xact_lock(hashtextextended($1, 33))", [email]);
    return work();
  });
}

async function login(runtime: AuthRuntime, email: string, data: Input) {
  const { password } = data;
  if (typeof password !== "string" || !password || password.length > maxPasswordLength) {
    return problem(400, "Enter your password.", "password");
  }
  return withCredentialLock(runtime, email, async () => {
    const response = await libraryRequest(runtime, "sign-in/email", { email, password, rememberMe: data.rememberMe === true });
    const cookies = response.headers.getSetCookie();
    const issuedSession = cookies.some((cookie) =>
      /^(?:__Secure-)?sumitech\.session_token=[^;]+/.test(cookie) && !/;\s*Max-Age=0(?:;|$)/i.test(cookie));
    if (response.ok && issuedSession) {
      await runtime.pool.query("delete from sumitech_auth.rate_buckets where key = $1", [runtime.digest("rate", "login\0" + email)]);
      return reply(200, { ok: true }, cookies);
    }
    if (response.status >= 500) {
      const { rows } = await runtime.pool.query<{ disabled_at: Date | null }>(
        "select disabled_at from sumitech_auth.users where email = $1", [email]);
      if (!rows[0]?.disabled_at) return problem(503, unavailable);
    }
    await audit(runtime, "login", "denied");
    return problem(401, genericLogin);
  });
}

async function sessionOperation(runtime: AuthRuntime, operation: string, data: Input, headers: Headers) {
  const identity = await getActiveIdentity(runtime, headers);
  if (!identity && operation !== "logout") return problem(401, "Your session has ended. Sign in again.");
  const requested = data.sessionId;
  if (operation === "revoke-session" && (typeof requested !== "string" || !uuid.test(requested))) {
    return problem(400, "Select a session.");
  }
  if (identity) {
    const action = operation === "logout" ? "logout" : operation === "revoke-all" ? "sessions_revoked" : "session_revoked";
    await withAuthTransaction(runtime.pool, async (db) => {
      await db.query("select set_config('sumitech.auth_action', $1, true)", [action]);
      await db.query(`
        delete from sumitech_auth.sessions where "userId" = $1 and ($2::uuid is null or id = $2)
      `, [identity.id, operation === "revoke-all" ? null : operation === "logout" ? identity.sessionId : requested]);
    });
  }
  if (operation === "logout" || operation === "revoke-all" || requested === identity?.sessionId) {
    const response = await libraryRequest(runtime, "sign-out", {}, headers.get("cookie") ?? undefined);
    if (!response.ok) return problem(503, unavailable);
    return reply(200, { ok: true, signedOut: true }, response.headers.getSetCookie());
  }
  return reply(200, { ok: true });
}

function newPassword(data: Input) {
  const value = data.password;
  return typeof value === "string" && Array.from(value).length >= minPasswordLength
    && value.length <= maxPasswordLength ? value : null;
}

async function invitation(runtime: AuthRuntime, operation: string, data: Input) {
  if (typeof data.token !== "string" || !tokenPattern.test(data.token)) return reply(200, { state: "invalid" });
  const tokenDigest = createHash("sha256").update(data.token).digest("hex");
  return withAuthTransaction(runtime.pool, async (db) => {
    const { rows } = await db.query<{ id: string; email: string; expired: boolean }>(`
      select id, email, expires_at <= statement_timestamp() as expired
      from sumitech_auth.invitations where token_digest = $1 and revoked_at is null and accepted_at is null
      for update
    `, [tokenDigest]);
    const invite = rows[0];
    if (!invite) return reply(200, { state: "invalid" });
    if (invite.expired) return reply(200, { state: "expired" });
    if (operation === "inspect-invitation") return reply(200, { state: "ready" });
    const name = typeof data.name === "string" ? data.name.trim() : "";
    if (!name || name.length > 80) return problem(400, "Enter a name of 80 characters or fewer.", "name");
    const password = newPassword(data);
    if (!password) return problem(400, "Choose a password with 15 to 128 characters.", "password");
    const alreadyRegistered = await db.query("select id from sumitech_auth.users where email = $1", [invite.email]);
    if (alreadyRegistered.rowCount) return reply(200, { state: "invalid" });
    const id = randomUUID();
    const hashedPassword = await hashPassword(password);
    const claim = await db.query(`
      select id from sumitech_auth.invitations where id = $1 and expires_at > statement_timestamp()
    `, [invite.id]);
    if (!claim.rowCount) return reply(200, { state: "expired" });
    await db.query("insert into sumitech.user_identities (id) values ($1)", [id]);
    await db.query("insert into sumitech_auth.users (id, name, email) values ($1, $2, $3)", [id, name, invite.email]);
    await db.query(`
      insert into sumitech_auth.accounts ("userId", "accountId", "providerId", password)
      values ($1, $2, 'credential', $3)
    `, [id, id, hashedPassword]);
    await db.query(`
      update sumitech_auth.invitations set accepted_at = statement_timestamp(), accepted_user_id = $1 where id = $2
    `, [id, invite.id]);
    await db.query(`
      insert into sumitech_auth.audit_events (actor_kind, actor_id, subject_id, action, outcome, source)
      values ('user', $1, $1, 'invitation_accepted', 'success', 'web')
    `, [id]);
    return reply(200, { state: "accepted" });
  });
}

async function emailOperation(runtime: AuthRuntime, operation: string, email: string, data: Input) {
  if (operation === "send-reset" || operation === "send-verification") {
    const reset = operation === "send-reset";
    await audit(runtime, reset ? "password_reset_requested" : "verification_requested", "accepted");
    after(async () => {
      try {
        await withCredentialLock(runtime, email, () => reset
          ? libraryRequest(runtime, "email-otp/request-password-reset", { email })
          : libraryRequest(runtime, "email-otp/send-verification-otp", { email, type: "email-verification" }));
      } catch {
        // Keep delivery failures independent of the public recovery response.
      }
    });
    return reply(200, { ok: true });
  }
  if (typeof data.code !== "string" || !codePattern.test(data.code)) {
    return problem(400, "Enter the 8-digit code from your email.", "code");
  }
  const code = data.code;
  const password = operation === "reset" ? newPassword(data) : null;
  if (operation === "reset" && !password) return problem(400, "Choose a password with 15 to 128 characters.", "password");
  const response = await withCredentialLock(runtime, email, async () => {
    const account = await runtime.pool.query("select id from sumitech_auth.users where email = $1 and disabled_at is null", [email]);
    if (!account.rowCount) return new Response(null, { status: 400 });
    return password
      ? libraryRequest(runtime, "email-otp/reset-password", { email, otp: code, password })
      : libraryRequest(runtime, "email-otp/verify-email", { email, otp: code });
  });
  if (response.ok) return reply(200, { ok: true });
  return response.status >= 500 ? problem(503, unavailable) : problem(400, invalidCode, "code");
}

export async function authenticationRequest(request: Request, operation: string) {
  if (!operations.has(operation)) return problem(404, "Account action unavailable.");
  try {
    const runtime = getAuthRuntime();
    if (!runtime) return problem(404, "Account services are unavailable.");
    if (new URL(request.url).origin !== runtime.origin || request.headers.get("origin") !== runtime.origin) {
      return problem(403, "The request was not accepted.");
    }
    const data = await readInput(request);
    if (!data) return problem(400, "The request was not accepted.");
    const usesEmail = ["login", "send-reset", "reset", "send-verification", "verify"].includes(operation);
    const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
    if (usesEmail && !isSyntheticEmail(email)) return problem(400, "Enter a valid development email address.", "email");
    await verifyAuthDatabase(runtime.pool);
    const limit = await enforceLimit(runtime, operation, usesEmail ? email : "");
    if (limit !== "allowed") {
      if (limit === "newly-limited") await audit(runtime, "request_limited", "denied");
      return problem(429, "Too many requests. Wait before trying again.");
    }
    if (operation === "login") return await login(runtime, email, data);
    if (usesEmail) return await emailOperation(runtime, operation, email, data);
    if (operation === "inspect-invitation" || operation === "accept-invitation") {
      return await invitation(runtime, operation, data);
    }
    return await sessionOperation(runtime, operation, data, request.headers);
  } catch {
    return problem(503, unavailable);
  }
}
