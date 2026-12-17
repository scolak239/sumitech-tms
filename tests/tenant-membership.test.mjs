import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { env } from "node:process";
import { setTimeout as wait } from "node:timers/promises";
import { after, before, test } from "node:test";
import { URL } from "node:url";
import { createRuntimeDatabase, openLocalDatabasePool } from "../.cache/m032-db/connection.js";
import { provisionSyntheticCompanies } from "../scripts/m034-fixtures.mjs";

const { AbortSignal, fetch } = globalThis;
const origin = env.SUMITECH_AUTH_ORIGIN;
assert.equal(new URL(origin).hostname, "localhost");
const migration = openLocalDatabasePool("migration", 4);
const backup = openLocalDatabasePool("backup");
const runtimePool = openLocalDatabasePool("runtime", 1);
const authPool = openLocalDatabasePool("auth");
const runtime = createRuntimeDatabase();
const directory = "/account/companies";
let fixture;
const cookies = new Map();
const principals = new Map();

function request(path, { cookie, method = "GET", data, from = origin } = {}) {
  const headers = { connection: "close" };
  if (cookie) headers.cookie = cookie;
  if (method === "POST") headers.origin = from;
  if (data) headers["content-type"] = "application/json";
  return fetch(origin + path, { method, headers, body: data ? JSON.stringify(data) : undefined,
    redirect: "manual", signal: AbortSignal.timeout(25_000) });
}

async function signIn(kind) {
  const user = fixture.users[kind];
  const response = await request("/api/access/login", {
    method: "POST", data: { email: user.email, password: user.password },
  });
  assert.equal(response.status, 200);
  const raw = response.headers.getSetCookie().find((value) => value.startsWith("sumitech.session_token="));
  assert.ok(raw);
  const cookie = raw.split(";", 1)[0];
  const value = decodeURIComponent(cookie.slice("sumitech.session_token=".length)).split(".", 1)[0];
  const { rows } = await migration.query('select id from sumitech_auth.sessions where token = $1 and "userId" = $2', [value, user.id]);
  assert.ok(rows[0]?.id);
  cookies.set(kind, cookie);
  principals.set(kind, { id: user.id, sessionId: rows[0].id });
}

const select = (kind, id, options = {}) => request("/api/companies/" + id + "/select", {
  method: "POST", cookie: cookies.get(kind), ...options,
});
const view = (kind, id) => request(directory + "/" + id, { cookie: cookies.get(kind) });
const member = (company, kind) => fixture.memberships[company].find(({ user }) => user === kind);

async function setTenant(db, tenantId) {
  await db.query("select set_config('sumitech.tenant_id', $1, true)", [tenantId]);
}

async function changeMembership(db, tenant, kind, state) {
  const company = fixture.companies[tenant].id;
  await setTenant(db, company);
  return db.query(`
    update sumitech.company_memberships set state = $1,
      removed_at = case when $1 = 'removed' then statement_timestamp() end
    where tenant_id = $2 and id = $3
  `, [state, company, member(tenant, kind).id]);
}

async function withWriter(work) {
  const client = await migration.connect();
  try {
    await client.query("begin");
    const result = await work(client);
    await client.query("commit");
    return result;
  } finally {
    try { await client.query("rollback"); } finally { client.release(); }
  }
}

async function expectBlocked(pid) {
  for (let attempt = 0; attempt < 30; attempt++) {
    const { rows } = await backup.query("select cardinality(pg_blocking_pids($1)) as blockers", [pid]);
    if (rows[0].blockers > 0) return;
    await wait(100);
  }
  assert.fail("Concurrent write did not wait for the authorization or ownership lock.");
}

before(async () => {
  fixture = await provisionSyntheticCompanies(migration);
  for (const kind of ["alpha", "beta", "both", "none", "suspended"]) await signIn(kind);
});
after(async () => {
  await Promise.all([migration.end(), backup.end(), runtimePool.end(), authPool.end(), runtime.close()]);
});

test("company lists show one, both or no eligible companies for the same global identity", async () => {
  for (const [kind, expected] of [["alpha", ["alpha"]], ["beta", ["beta"]], ["both", ["alpha", "beta"]],
    ["none", []], ["suspended", ["beta"]]]) {
    const response = await request(directory, { cookie: cookies.get(kind) });
    assert.equal(response.status, 200);
    assert.match(response.headers.get("cache-control"), /no-store/i);
    const html = await response.text();
    for (const [company, details] of Object.entries(fixture.companies)) {
      assert.equal(html.includes(details.id), expected.includes(company));
    }
    if (!expected.length) assert.match(html, /no active company access/i);
  }
  const anonymous = await request(directory);
  assert.equal(anonymous.status, 307);
  assert.equal(anonymous.headers.get("location"), "/auth/login");
});

test("direct URLs and POST reject foreign, suspended, forged and missing companies without disclosure", async () => {
  for (const [kind, company] of [["alpha", fixture.companies.beta.id], ["both", fixture.companies.gamma.id],
    ["suspended", fixture.companies.alpha.id], ["none", fixture.companies.alpha.id], ["both", randomUUID()],
    ["both", "forged-company"]]) {
    const post = await select(kind, company);
    assert.equal(post.status, 404);
    assert.equal(await post.text(), "Company unavailable.");
    assert.match(post.headers.get("cache-control"), /no-store/i);
    const get = await view(kind, company);
    assert.equal(get.status, 404);
    assert.match(get.headers.get("cache-control"), /no-store/i);
    const body = await get.text();
    assert.match(body, /Company unavailable/);
    assert.doesNotMatch(body, /Company Alpha|Company Beta|Company Gamma/);
  }
  const id = fixture.companies.alpha.id;
  assert.equal((await select("unknown", id)).status, 401);
  assert.equal((await select("alpha", id, { from: "https://example.test" })).status, 403);
  assert.equal((await select("alpha", id, { data: { tenantId: fixture.companies.beta.id } })).headers.get("location"), directory + "/" + id);
});

test("selecting a company and concurrent views keep each tab scoped to its URL", async () => {
  const { alpha, beta } = fixture.companies;
  const [a, b] = await Promise.all([select("both", alpha.id), select("both", beta.id)]);
  assert.equal(a.status, 303);
  assert.equal(b.status, 303);
  assert.equal(a.headers.get("location"), directory + "/" + alpha.id);
  assert.equal(b.headers.get("location"), directory + "/" + beta.id);
  assert.equal(a.headers.getSetCookie().length + b.headers.getSetCookie().length, 0);
  for (const [result, owned, other] of [
    [await view("both", alpha.id), alpha.name, beta.name], [await view("both", beta.id), beta.name, alpha.name],
  ]) {
    assert.equal(result.status, 200);
    assert.match(result.headers.get("cache-control"), /no-store/i);
    const html = await result.text();
    assert.ok(html.includes(owned));
    assert.ok(!html.includes(other));
  }
});

test("company writes and cross-tenant reads are denied under runtime grants and scoped constraints", async () => {
  const { alpha, beta } = fixture.companies;
  const visible = await runtime.withTenantTransaction(principals.get("both"), alpha.id, "view", async (db) => {
    return (await db.query("select id from sumitech.companies where id = $1", [beta.id])).rowCount;
  });
  assert.equal(visible, 0);
  for (const sql of [
    "insert into sumitech.company_memberships (tenant_id, id, user_id, state) values ($1,$2,$3,'active')",
    "update sumitech.company_memberships set state = 'suspended' where tenant_id = $1",
    "delete from sumitech.company_memberships where tenant_id = $1",
  ]) {
    await assert.rejects(runtimePool.query(sql, [beta.id, ...(/insert/.test(sql) ? [randomUUID(), fixture.users.alpha.id] : [])]), { code: "42501" });
  }
  await assert.rejects(withWriter(async (db) => {
    await setTenant(db, alpha.id);
    await db.query(`
      insert into sumitech.tenant_audit_events (tenant_id, id, actor_membership_id, action, entity_type, entity_id, event_time)
      values ($1, $2, $3, 'synthetic review', 'membership', $3, statement_timestamp())
    `, [alpha.id, randomUUID(), member("beta", "both").id]);
  }), { code: "23503" });
});

test("runtime and authentication roles cannot assume guard authority or set trusted scope with a selector", async () => {
  const { rows } = await backup.query(`
    select rolcanlogin, rolsuper, rolbypassrls,
      has_schema_privilege(rolname, 'sumitech', 'CREATE') as create_objects,
      has_column_privilege(rolname, 'sumitech_auth.sessions', 'token', 'SELECT') as read_tokens,
      has_column_privilege(rolname, 'sumitech_auth.accounts', 'password', 'SELECT') as read_passwords
    from pg_roles where rolname = 'sumitech_membership_guard'
  `);
  assert.equal(rows.length, 1);
  assert.ok(Object.values(rows[0]).every((privilege) => privilege === false));
  for (const db of [runtimePool, authPool]) await assert.rejects(db.query("set role sumitech_membership_guard"), { code: "42501" });
  await assert.rejects(authPool.query("select id from sumitech.companies"), { code: "42501" });
  await assert.rejects(runtimePool.query("select id from sumitech_auth.sessions"), { code: "42501" });
  const client = await runtimePool.connect();
  try {
    await client.query("begin");
    await setTenant(client, fixture.companies.alpha.id);
    assert.equal((await client.query("select id from sumitech.companies")).rowCount, 0);
    const forged = await client.query("select sumitech.prepare_company_access($1, $2, $3, 'view') as allowed",
      [fixture.users.alpha.id, principals.get("both").sessionId, fixture.companies.alpha.id]);
    assert.equal(forged.rows[0].allowed, false);
  } finally {
    try { await client.query("rollback"); } finally { client.release(); }
  }
});

test("runtime pooled connection clears tenant and session after commit and rollback", async () => {
  const a = principals.get("both");
  const pid = (await runtimePool.query("select pg_backend_pid() as pid")).rows[0].pid;
  for (const [company, finish] of [["alpha", "commit"], ["beta", "rollback"]]) {
    const id = fixture.companies[company].id;
    const db = await runtimePool.connect();
    try {
      await db.query("begin");
      const { rows } = await db.query("select sumitech.prepare_company_access($1, $2, $3, 'view') as allowed", [a.id, a.sessionId, id]);
      assert.equal(rows[0].allowed, true);
      assert.deepEqual((await db.query("select id from sumitech.companies")).rows, [{ id }]);
      await db.query(finish);
    } finally { try { await db.query("rollback"); } finally { db.release(); } }
    const { rows } = await runtimePool.query(`
      select pg_backend_pid() as pid, sumitech.current_tenant_id() as tenant,
        nullif(current_setting('sumitech.company_session', true), '') as session
    `);
    assert.deepEqual(rows[0], { pid, tenant: null, session: null });
  }
});

test("suspension and removal preserve history and deny stale pages without changing the other company", async () => {
  await withWriter((db) => changeMembership(db, "alpha", "suspended", "active"));
  assert.equal((await view("suspended", fixture.companies.alpha.id)).status, 200);
  await withWriter((db) => changeMembership(db, "alpha", "suspended", "removed"));
  assert.equal((await view("suspended", fixture.companies.alpha.id)).status, 404);
  assert.equal((await select("suspended", fixture.companies.alpha.id)).status, 404);
  assert.equal((await view("suspended", fixture.companies.beta.id)).status, 200);
  const row = (await backup.query("select state, removed_at from sumitech.company_memberships where tenant_id = $1 and id = $2",
    [fixture.companies.alpha.id, member("alpha", "suspended").id])).rows[0];
  assert.equal(row.state, "removed");
  assert.ok(row.removed_at instanceof Date);
});

test("in-flight authorized work finishes before concurrent revocation and subsequent work is denied", async () => {
  const tenant = fixture.companies.beta.id;
  const principal = principals.get("suspended");
  let release;
  let entered;
  const gate = new Promise((resolve) => { release = resolve; });
  const started = new Promise((resolve) => { entered = resolve; });
  const active = runtime.withTenantTransaction(principal, tenant, "view", async (db) => {
    entered();
    await gate;
    return (await db.query("select id from sumitech.companies")).rows[0].id;
  });
  const writer = await migration.connect();
  try {
    assert.equal(await Promise.race([started.then(() => "started"), active.then(() => "ended")]), "started");
    await writer.query("begin");
    const pid = (await writer.query("select pg_backend_pid() as pid")).rows[0].pid;
    const revocation = changeMembership(writer, "beta", "suspended", "suspended");
    await expectBlocked(pid);
    release();
    assert.equal(await active, tenant);
    assert.equal((await revocation).rowCount, 1);
    await writer.query("commit");
    assert.equal((await view("suspended", tenant)).status, 404);
    assert.deepEqual(await runtime.listCompanies(principal), []);
  } finally {
    release();
    try { await writer.query("rollback"); } finally { writer.release(); }
  }
});

test("global disablement and sign-out revoke company access across the session", async () => {
  const disabled = fixture.users.disabled;
  const blocked = await request("/api/access/login", { method: "POST", data: { email: disabled.email, password: disabled.password } });
  assert.equal(blocked.status, 401);
  await migration.query("update sumitech_auth.users set disabled_at = null where id = $1", [disabled.id]);
  await signIn("disabled");
  for (const { id } of [fixture.companies.alpha, fixture.companies.beta]) assert.equal((await view("disabled", id)).status, 200);
  await withWriter(async (db) => {
    await db.query("update sumitech_auth.users set disabled_at = statement_timestamp() where id = $1", [disabled.id]);
    await db.query('delete from sumitech_auth.sessions where "userId" = $1', [disabled.id]);
  });
  for (const { id } of [fixture.companies.alpha, fixture.companies.beta]) assert.equal((await select("disabled", id)).status, 401);

  const logout = await request("/api/access/logout", { method: "POST", cookie: cookies.get("both"), data: {} });
  assert.equal(logout.status, 200);
  assert.equal((await select("both", fixture.companies.beta.id)).status, 401);
  assert.equal((await view("both", fixture.companies.alpha.id)).status, 307);
  await signIn("both");
});

test("simultaneous ownership changes preserve the last eligible owner", async () => {
  const first = await migration.connect();
  const second = await migration.connect();
  try {
    await first.query("begin");
    await second.query("begin");
    const pid = (await second.query("select pg_backend_pid() as pid")).rows[0].pid;
    await changeMembership(first, "alpha", "alpha", "suspended");
    const racing = changeMembership(second, "alpha", "both", "suspended");
    await expectBlocked(pid);
    await first.query("commit");
    await racing;
    await assert.rejects(second.query("commit"), { code: "23514" });
    const remaining = await backup.query(`
      select user_id from sumitech.company_memberships where tenant_id = $1 and state = 'active' and is_owner
    `, [fixture.companies.alpha.id]);
    assert.deepEqual(remaining.rows, [{ user_id: fixture.users.both.id }]);
  } finally {
    try { await first.query("rollback"); await second.query("rollback"); } finally { first.release(); second.release(); }
  }
  await assert.rejects(withWriter((db) =>
    db.query("update sumitech_auth.users set disabled_at = statement_timestamp() where id = $1", [fixture.users.beta.id])),
  { code: "23514" });
  assert.equal((await view("beta", fixture.companies.beta.id)).status, 200);
});

test("switch and lifecycle audit capture safe attribution and roll back with failed operations", async () => {
  const company = fixture.companies.beta.id;
  const actor = principals.get("both");
  const auditCount = async () => (await backup.query(`
    select count(*)::int as total from sumitech.company_access_events
    where subject_company_id = $1 and actor_id = $2 and action = 'company_selected'
  `, [company, actor.id])).rows[0].total;
  const initial = await auditCount();
  await assert.rejects(runtime.withTenantTransaction(actor, company, "select", async () => {
    throw new Error("Synthetic rollback");
  }), { message: "The database operation could not be completed." });
  assert.equal(await auditCount(), initial);
  assert.equal((await select("both", company)).status, 303);
  assert.equal(await auditCount(), initial + 1);
  const { rows } = await backup.query(`
    select scope, actor_kind, actor_membership_id, action, outcome, tenant_id, subject_company_id
    from sumitech.company_access_events where actor_id = $1 or subject_company_id = $2
  `, [actor.id, fixture.companies.alpha.id]);
  assert.ok(rows.some((row) => row.action === "company_selected" && row.scope === "company"
    && row.actor_membership_id === member("beta", "both").id && row.tenant_id === company));
  assert.ok(rows.some((row) => row.action === "company_access_denied" && row.scope === "authentication"
    && row.tenant_id === null && row.subject_company_id === null));
  for (const action of ["company_provisioned", "membership_created", "company_owner_granted",
    "membership_reactivated", "membership_removed", "membership_suspended"]) {
    assert.ok(rows.some((row) => row.action === action && row.scope === "platform" && row.actor_kind === "local_operator"), action);
  }
  await assert.rejects(runtimePool.query("delete from sumitech.company_access_events where false"), { code: "42501" });
});
