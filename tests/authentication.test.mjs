import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { basename, join } from "node:path";
import { env, execPath } from "node:process";
import { setTimeout as wait } from "node:timers/promises";
import { after, before, test } from "node:test";
import { URL, URLSearchParams } from "node:url";
import { assertLocalDatabaseTarget, localTargetQuery, openLocalDatabasePool } from "../.cache/m032-db/connection.js";

const { AbortSignal, fetch } = globalThis;
const origin = env.SUMITECH_AUTH_ORIGIN;
assert.equal(new URL(origin).hostname, "localhost");
assert.equal(env.SUMITECH_AUTH_MODE, "local-synthetic");
const inbox = join(".cache", "m033-inbox");
const devInbox = env.SUMITECH_TEST_AUTH_INBOX ?? inbox;
const migration = openLocalDatabasePool("migration");
const authDb = openLocalDatabasePool("auth");
const password = () => randomBytes(25).toString("base64url");
const address = () => `qa-${randomBytes(8).toString("hex")}@sumitech.test`;
const startedAt = new Date();
const account = { email: address(), password: password() };
const other = { email: address(), password: password() };

async function post(operation, data, { cookie, from = origin } = {}) {
  const headers = { "content-type": "application/json", connection: "close" };
  if (from) headers.origin = from;
  if (cookie) headers.cookie = cookie;
  const response = await fetch(origin + "/api/access/" + operation, {
    method: "POST", headers, body: JSON.stringify(data), redirect: "manual",
    signal: AbortSignal.timeout(25_000),
  });
  return { status: response.status, headers: response.headers, result: await response.json() };
}

async function status(cookie) {
  const response = await fetch(origin + "/account", {
    headers: cookie ? { cookie, connection: "close" } : { connection: "close" },
    redirect: "manual",
    signal: AbortSignal.timeout(25_000),
  });
  return { status: response.status, location: response.headers.get("location") };
}

function operator(action, email) {
  return execFileSync(execPath, ["scripts/m033-operator.mjs", action, email], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
}

async function issue(email) {
  const printed = operator("invite", email);
  const file = basename(printed);
  assert.ok(/^[0-9a-f-]{36}\.json$/.test(file));
  const message = JSON.parse(await readFile(join(inbox, file), "utf8"));
  const token = new URLSearchParams(new URL(message.url).hash.slice(1)).get("token");
  assert.ok(token);
  return token;
}

async function messagesFor(email, purpose) {
  const files = await readdir(devInbox).catch(() => []);
  const entries = await Promise.all(files.filter((file) => file.endsWith(".json")).map(async (file) =>
    JSON.parse(await readFile(join(devInbox, file), "utf8"))));
  return entries.filter((entry) => entry.email === email && entry.purpose === purpose)
    .sort((a, b) => a.issuedAt.localeCompare(b.issuedAt));
}

async function requestCode(email, purpose) {
  const before = (await messagesFor(email, purpose)).length;
  const dispatch = purpose === "email-verification" ? "send-verification" : "send-reset";
  assert.equal((await post(dispatch, { email })).status, 200);
  for (let attempt = 0; attempt < 75; attempt++) {
    const messages = await messagesFor(email, purpose);
    if (messages.length > before) return messages.at(-1).code;
    await wait(100);
  }
  assert.fail("No code arrived in the local synthetic inbox.");
}

async function inviteAndVerify(user) {
  const token = await issue(user.email);
  const result = await post("accept-invitation", {
    token, name: "Synthetic Auth Test", password: user.password, role: "platform_admin", tenantId: "untrusted",
  });
  assert.equal(result.result.state, "accepted");
  const code = await requestCode(user.email, "email-verification");
  assert.equal((await post("verify", { email: user.email, code })).status, 200);
}

async function signIn(user, rememberMe = false, extra = {}) {
  const result = await post("login", { ...user, rememberMe, ...extra });
  assert.equal(result.status, 200);
  const cookies = result.headers.getSetCookie();
  const session = cookies.find((cookie) => cookie.startsWith("sumitech.session_token="));
  assert.ok(session?.includes("HttpOnly"));
  assert.ok(session.includes("SameSite=Lax") && session.includes("Path=/"));
  assert.equal(session.includes("Max-Age="), rememberMe);
  assert.equal(Object.hasOwn(result.result, "token"), false);
  return cookies.filter((cookie) => !cookie.includes("Max-Age=0")).map((cookie) => cookie.split(";", 1)[0]).join("; ");
}

function storedToken(cookie) {
  const entry = cookie.split("; ").find((field) => field.startsWith("sumitech.session_token="));
  return decodeURIComponent(entry.slice("sumitech.session_token=".length)).split(".", 1)[0];
}

async function sessionId(cookie) {
  const { rows } = await migration.query("select id from sumitech_auth.sessions where token = $1", [storedToken(cookie)]);
  assert.ok(rows[0]?.id);
  return rows[0].id;
}

before(async () => {
  for (const [pool, role] of [[migration, "migration"], [authDb, "auth"]]) {
    assertLocalDatabaseTarget(role, (await pool.query(localTargetQuery)).rows[0]);
  }
});
after(async () => { await Promise.all([migration.end(), authDb.end()]); });

test("invite-only onboarding allows one concurrent acceptance and requires one-use email verification", async () => {
  const token = await issue(account.email);
  assert.equal((await post("inspect-invitation", { token })).result.state, "ready");
  const details = { token, name: "Synthetic Auth Test", password: account.password, role: "platform_admin", tenantId: address() };
  const attempts = await Promise.all([post("accept-invitation", details), post("accept-invitation", details)]);
  assert.deepEqual(attempts.map(({ result }) => result.state).sort(), ["accepted", "invalid"]);
  assert.equal((await post("login", account)).status, 401);
  const code = await requestCode(account.email, "email-verification");
  const verifies = await Promise.all([post("verify", { email: account.email, code }), post("verify", { email: account.email, code })]);
  assert.deepEqual(verifies.map(({ status }) => status).sort(), [200, 400]);
  await inviteAndVerify(other);
});

test("expired and revoked invitations cannot be redeemed", async () => {
  const email = address();
  const expired = await issue(email);
  await migration.query("update sumitech_auth.invitations set expires_at = statement_timestamp() - interval '1 minute' where email = $1", [email]);
  const candidate = { name: "Synthetic Auth Test", password: password() };
  assert.equal((await post("accept-invitation", { ...candidate, token: expired })).result.state, "expired");
  const revoked = await issue(email);
  operator("revoke-invitation", email);
  assert.equal((await post("accept-invitation", { ...candidate, token: revoked })).result.state, "invalid");
  assert.equal((await post("inspect-invitation", { token: "invalid" })).result.state, "invalid");
});

test("direct registration is unavailable and identity never conveys tenant or platform authority", async () => {
  assert.equal((await post("sign-up", { email: address(), password: password() })).status, 404);
  const bare = await fetch(origin + "/api/auth/sign-up/email", { method: "POST", redirect: "manual" });
  assert.equal(bare.status, 404);
  const check = await migration.query(`
    select count(*)::int as matches from sumitech_auth.users u
    join sumitech.company_memberships m on m.user_id = u.id where u.email = $1
  `, [account.email]);
  assert.equal(check.rows[0].matches, 0);
  await assert.rejects(authDb.query("select id from sumitech.companies"), { code: "42501" });
  await assert.rejects(authDb.query("set role sumitech_migrator"), { code: "42501" });
});

test("known and unknown login failures match and Remember me changes cookie persistence", async () => {
  const bad = password();
  const known = await post("login", { email: account.email, password: bad });
  const unknown = await post("login", { email: address(), password: bad });
  assert.equal(known.status, 401);
  assert.equal(unknown.status, known.status);
  assert.deepEqual(unknown.result, known.result);
  const short = await signIn(account);
  const remembered = await signIn(account, true);
  assert.ok(storedToken(short) !== storedToken(remembered));
  const lifetime = (await migration.query(`
    select extract(epoch from "expiresAt" - "createdAt")::int as seconds
    from sumitech_auth.sessions where token = any($1) order by seconds
  `, [[storedToken(short), storedToken(remembered)]])).rows.map(({ seconds }) => seconds);
  assert.deepEqual(lifetime, [86_400, 604_800]);
});

test("signing out a remembered session clears its cookie and removes server authority", async () => {
  const cookie = await signIn(account, true);
  const id = await sessionId(cookie);
  assert.equal((await status(cookie)).status, 200);

  const logout = await post("logout", {}, { cookie });
  assert.equal(logout.status, 200);
  assert.equal(logout.result.signedOut, true);
  assert.ok(logout.headers.getSetCookie().some((value) =>
    value.startsWith("sumitech.session_token=") && value.includes("Max-Age=0")));
  const session = await migration.query("select id from sumitech_auth.sessions where id = $1", [id]);
  assert.equal(session.rowCount, 0);
  assert.equal((await status(cookie)).location, "/auth/login?status=expired");
  assert.equal((await status()).location, "/auth/login");
});

test("repeated login failures trigger a shared per-account limit and the operator can unlock it", async () => {
  const fail = { email: account.email, password: password() };
  for (let attempt = 0; attempt < 6; attempt++) assert.equal((await post("login", fail)).status, 401);
  assert.equal((await post("login", account)).status, 429);
  operator("unlock", account.email);
  assert.equal((await status(await signIn(account))).status, 200);
});

test("anonymous, forged, absolutely expired, and inactive sessions cannot use the account", async () => {
  assert.equal((await post("revoke-all", {})).status, 401);
  assert.equal((await status()).location, "/auth/login");
  assert.equal((await status("sumitech.session_token=invalid")).status, 307);
  const expired = await signIn(account);
  assert.equal((await status(expired)).status, 200);
  await migration.query('update sumitech_auth.sessions set "expiresAt" = statement_timestamp() - interval \'1 minute\' where id = $1', [await sessionId(expired)]);
  assert.equal((await status(expired)).location, "/auth/login?status=expired");
  const inactive = await signIn(account, true);
  await migration.query("update sumitech_auth.sessions set last_seen_at = statement_timestamp() - interval '31 minutes' where id = $1", [await sessionId(inactive)]);
  assert.equal((await status(inactive)).location, "/auth/login?status=expired");
});

test("revocation and logout stop sessions, and a user cannot revoke another account's session", async () => {
  const current = await signIn(account);
  const previous = await signIn(account);
  const unrelated = await signIn(other);
  assert.equal((await post("revoke-session", { sessionId: await sessionId(unrelated) }, { cookie: current })).status, 200);
  assert.equal((await status(unrelated)).status, 200);
  assert.equal((await post("revoke-session", { sessionId: await sessionId(previous) }, { cookie: current })).status, 200);
  assert.equal((await status(previous)).status, 307);
  const logout = await post("logout", {}, { cookie: current });
  assert.equal(logout.status, 200);
  assert.ok(logout.headers.getSetCookie().some((cookie) => cookie.startsWith("sumitech.session_token=") && cookie.includes("Max-Age=0")));
  assert.equal((await status(current)).status, 307);
  const revokeAll = await signIn(account);
  const another = await signIn(account);
  assert.equal((await post("revoke-all", {}, { cookie: revokeAll })).status, 200);
  assert.equal((await status(revokeAll)).status, 307);
  assert.equal((await status(another)).status, 307);
});

test("recovery is generic, codes expire and cannot be replayed, and password reset revokes existing sessions", async () => {
  const cookie = await signIn(account);
  const expiredCode = await requestCode(account.email, "forget-password");
  const unknownEmail = address();
  const unknown = await post("send-reset", { email: unknownEmail });
  assert.deepEqual(unknown.result, { ok: true });
  assert.equal(unknown.status, 200);
  const identifier = createHash("sha256").update("forget-password-otp-" + account.email).digest("base64url");
  const updated = await migration.query(`
    update sumitech_auth.verifications set "expiresAt" = statement_timestamp() - interval '1 minute' where identifier = $1
  `, [identifier]);
  assert.equal(updated.rowCount, 1);
  assert.equal((await post("reset", { email: account.email, password: password(), code: expiredCode })).status, 400);
  assert.equal((await status(cookie)).status, 200);
  const code = await requestCode(account.email, "forget-password");
  const changedPassword = password();
  const payload = { email: account.email, password: changedPassword, code };
  const results = await Promise.all([post("reset", payload), post("reset", payload)]);
  assert.deepEqual(results.map(({ status }) => status).sort(), [200, 400]);
  assert.equal((await status(cookie)).status, 307);
  assert.equal((await post("login", account)).status, 401);
  account.password = changedPassword;
  assert.equal((await status(await signIn(account))).status, 200);
  assert.equal((await messagesFor(unknownEmail, "forget-password")).length, 0);
});

test("disablement invalidates sign-in and existing sessions and reactivation requires a fresh session", async () => {
  const cookie = await signIn(account);
  operator("disable", account.email);
  assert.equal((await status(cookie)).status, 307);
  assert.equal((await post("login", account)).status, 401);
  operator("enable", account.email);
  assert.equal((await status(cookie)).status, 307);
  assert.equal((await status(await signIn(account))).status, 200);
});

test("forms use POST and mutations reject cross-origin requests and untrusted redirects", async () => {
  const form = await fetch(origin + "/auth/login", { signal: AbortSignal.timeout(25_000) });
  assert.equal(form.status, 200);
  const html = await form.text();
  assert.match(html, /<form(?=[^>]* method="post")(?=[^>]* action="\/api\/access\/login")[^>]*>/);
  assert.match(html, /<input(?=[^>]* name="email")(?=[^>]* autocomplete="username")[^>]*>/i);
  assert.match(html, /<input(?=[^>]* name="password")(?=[^>]* autocomplete="current-password")[^>]*>/i);
  const rememberEmail = html.match(/<input(?=[^>]* name="rememberEmail")(?=[^>]* type="checkbox")[^>]*>/i)?.[0];
  assert.ok(rememberEmail);
  assert.doesNotMatch(rememberEmail, /\schecked\b/i);
  const nativeForm = await fetch(origin + "/api/access/login", {
    method: "POST",
    headers: { origin },
    body: new URLSearchParams({ email: account.email, password: account.password }),
    signal: AbortSignal.timeout(25_000),
  });
  assert.equal(nativeForm.status, 400);
  assert.equal((await post("login", account, { from: "https://example.test" })).status, 403);
  assert.equal((await post("login", account, { from: "" })).status, 403);
  const malicious = await post("login", { ...account, callbackURL: "https://example.test", role: "platform_admin" });
  assert.equal(malicious.status, 200);
  assert.equal(malicious.headers.get("location"), null);
  assert.deepEqual(malicious.result, { ok: true });
});

test("audit is append-only, explicit about authentication scope, and free of credential or email fields", async () => {
  await assert.rejects(authDb.query("delete from sumitech_auth.audit_events where false"), { code: "42501" });
  await assert.rejects(authDb.query("update sumitech_auth.audit_events set action = 'login' where false"), { code: "42501" });
  const data = await migration.query(`
    select scope, actor_kind, action, outcome, occurred_at, recorded_at
    from sumitech_auth.audit_events where recorded_at >= $1 order by recorded_at
  `, [startedAt]);
  for (const action of ["login", "logout", "session_revoked", "sessions_revoked", "password_reset_requested", "password_reset",
    "email_verified", "invitation_accepted", "account_locked", "account_unlocked", "account_disabled", "account_enabled"]) {
    assert.ok(data.rows.some((row) => row.action === action), action);
  }
  assert.ok(data.rows.some((row) => row.action === "login" && row.actor_kind === "anonymous" && row.outcome === "denied"));
  assert.ok(data.rows.every((row) => row.scope === "authentication" && row.occurred_at && row.recorded_at));
  const columns = await migration.query(`
    select column_name from information_schema.columns where table_schema = 'sumitech_auth' and table_name = 'audit_events'
  `);
  assert.ok(columns.rows.every(({ column_name }) => !/email|password|token|ip|agent/.test(column_name)));
});
