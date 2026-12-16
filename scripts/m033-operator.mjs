import { createHash, createHmac, randomBytes, randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import console from "node:console";
import { argv, cwd, env } from "node:process";
import { URL } from "node:url";
import { assertLocalDatabaseTarget, localTargetQuery, openLocalDatabasePool } from "../.cache/m032-db/connection.js";

const [action, input] = argv.slice(2);
const email = input?.trim().toLowerCase();
const origin = URL.parse(env.SUMITECH_AUTH_ORIGIN ?? "");
const actions = ["invite", "revoke-invitation", "disable", "enable", "unlock"];
if (!actions.includes(action) || !email || email.length > 254 || !/^[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.test$/.test(email)
  || env.NODE_ENV === "production" || env.SUMITECH_AUTH_MODE !== "local-synthetic"
  || !origin || origin.origin !== env.SUMITECH_AUTH_ORIGIN || origin.hostname !== "localhost" || origin.protocol !== "http:" || !origin.port
  || !/^[0-9a-f]{64}$/.test(env.SUMITECH_AUTH_SECRET ?? "")) {
  throw new Error("Supply a local operation and synthetic .test email with the local authentication configuration.");
}

const pool = openLocalDatabasePool("migration");
let output;
try {
  const db = await pool.connect();
  try {
    await db.query("begin");
    const target = await db.query(localTargetQuery);
    assertLocalDatabaseTarget("migration", target.rows[0]);
    await db.query("select pg_advisory_xact_lock(hashtextextended($1, 33))", [email]);
    const { rows } = await db.query("select id from sumitech_auth.users where email = $1", [email]);
    const subject = rows[0]?.id ?? null;
    let event;
    if (action === "invite" || action === "revoke-invitation") {
      if (action === "invite" && subject) throw new Error("Account already exists.");
      const revoked = await db.query(`
        update sumitech_auth.invitations set revoked_at = statement_timestamp()
        where email = $1 and accepted_at is null and revoked_at is null
      `, [email]);
      if (revoked.rowCount) {
        await db.query(`
          insert into sumitech_auth.audit_events (actor_kind, action, outcome, source)
          values ('local_operator', 'invitation_revoked', 'success', 'local_operator')
        `);
      }
      if (action === "invite") {
        const token = randomBytes(32).toString("base64url");
        const digest = createHash("sha256").update(token).digest("hex");
        await db.query(`
          insert into sumitech_auth.invitations (email, token_digest, expires_at)
          values ($1, $2, statement_timestamp() + interval '24 hours')
        `, [email, digest]);
        const inbox = join(cwd(), ".cache", "m033-inbox");
        await mkdir(inbox, { recursive: true, mode: 0o700 });
        const name = `${randomUUID()}.json`;
        await writeFile(join(inbox, name), JSON.stringify({
          email, purpose: "invitation", url: origin.origin + "/auth/invitation#token=" + token,
          issuedAt: new Date().toISOString(),
        }), { flag: "wx", mode: 0o600 });
        output = join(".cache", "m033-inbox", name);
        event = "invitation_issued";
      }
    } else {
      if (!subject) throw new Error("Account unavailable.");
      if (action === "disable") {
        const changed = await db.query("update sumitech_auth.users set disabled_at = statement_timestamp() where id = $1 and disabled_at is null", [subject]);
        await db.query('delete from sumitech_auth.sessions where "userId" = $1', [subject]);
        const identifiers = ["email-verification", "forget-password"].map((purpose) =>
          createHash("sha256").update(purpose + "-otp-" + email).digest("base64url"));
        await db.query("delete from sumitech_auth.verifications where identifier = any($1)", [identifiers]);
        if (changed.rowCount) event = "account_disabled";
      } else if (action === "enable") {
        const changed = await db.query("update sumitech_auth.users set disabled_at = null where id = $1 and disabled_at is not null", [subject]);
        if (changed.rowCount) event = "account_enabled";
      } else {
        const key = createHmac("sha256", env.SUMITECH_AUTH_SECRET).update("rate\0login\0" + email).digest("hex");
        const cleared = await db.query("delete from sumitech_auth.rate_buckets where key = $1", [key]);
        if (cleared.rowCount) event = "account_unlocked";
      }
    }
    if (event) {
      await db.query(`
        insert into sumitech_auth.audit_events (actor_kind, subject_id, action, outcome, source)
        values ('local_operator', $1, $2, 'success', 'local_operator')
      `, [subject, event]);
    }
    await db.query("commit");
  } catch {
    await db.query("rollback");
    throw new Error("Local authentication operation failed.");
  } finally {
    db.release();
  }
} finally {
  await pool.end();
}
console.log(output ? `Local invitation saved in ${output}` : "Local authentication operation complete.");
