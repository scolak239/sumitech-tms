import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import { URL } from "node:url";
import {
  assertLocalDatabaseTarget, createRuntimeDatabase, localTargetQuery, openLocalDatabasePool, readLocalDatabaseUrl,
} from "../.cache/m032-db/connection.js";
import { actorA, actorB, spareUser, tenantA, tenantB, testMembershipId } from "../scripts/m032-fixtures.mjs";

const pool = openLocalDatabasePool("runtime");
const migration = openLocalDatabasePool("migration");
const runtime = createRuntimeDatabase();
const backup = openLocalDatabasePool("backup");
after(async () => { await Promise.all([pool.end(), migration.end(), runtime.close(), backup.end()]); });

async function setTenant(client, tenantId) {
  await client.query("select set_config('sumitech.tenant_id', $1, true)", [tenantId]);
}

async function withTransaction(work, { role = "migration", commit = false } = {}) {
  const client = await (role === "migration" ? migration : pool).connect();
  try {
    await client.query("begin");
    const target = await client.query(localTargetQuery);
    assertLocalDatabaseTarget(role, target.rows[0]);
    const result = await work(client);
    if (commit) await client.query("commit");
    return result;
  } finally {
    try { await client.query("rollback"); } finally { client.release(); }
  }
}
const withRollback = withTransaction;

const byTenantMembership = "from sumitech.company_memberships where tenant_id = $1 and id = $2";
const insertMembership = "insert into sumitech.company_memberships (tenant_id, id, user_id, state) values ($1, $2, $3, 'active')";
const fixtureTenants = [tenantA.id, tenantB.id];
const tenantIds = (rows) => rows.map(({ tenant_id }) => tenant_id);

function insertAudit(client, tenantId, actor, id = randomUUID()) {
  return client.query(
    `insert into sumitech.tenant_audit_events
       (tenant_id, id, actor_membership_id, action, entity_type, entity_id, event_time)
     values ($1, $2, $3, $4, 'membership', $5, $6) returning id`,
    [tenantId, id, actor, "synthetic membership review", actorA.id, new Date("2026-12-15T12:00:00Z")],
  );
}

test("configuration requires the local marker, fixed loopback endpoint and expected role", () => {
  const local = new URL("postgresql://sumitech_runtime@127.0.0.1:55432/sumitech_dev_m032");
  local.password = "synthetic";
  const env = { SUMITECH_DB_ENV: "local-synthetic", SUMITECH_DB_RUNTIME_URL: local.href };
  assert.equal(readLocalDatabaseUrl("runtime", env), local.href);
  assert.throws(() => readLocalDatabaseUrl("runtime", {}), /local-synthetic/);
  for (const [field, value] of [
    ["hostname", "192.0.2.1"], ["port", "5432"], ["pathname", "/postgres"],
    ["username", "sumitech_migrator"], ["password", ""], ["search", "?application_name=other"],
  ]) {
    const changed = new URL(local.href);
    changed[field] = value;
    assert.throws(() => readLocalDatabaseUrl("runtime", { ...env, SUMITECH_DB_RUNTIME_URL: changed.href }),
      { message: "SUMITECH_DB_RUNTIME_URL must provide the expected role and a password for the isolated loopback database." });
  }
});

test("runtime connects without owner, bypass, administrative or schema-creation rights", async () => {
  const target = await pool.query(localTargetQuery);
  assertLocalDatabaseTarget("runtime", target.rows[0]);
  const { rows } = await pool.query(`
    select rolsuper, rolcreatedb, rolcreaterole, rolreplication, rolbypassrls,
      pg_has_role(current_user, 'sumitech_migrator', 'MEMBER') as migration_member,
      pg_has_role(current_user, 'sumitech_backup', 'MEMBER') as backup_member,
      has_schema_privilege('sumitech', 'CREATE') as create_object,
      has_table_privilege('sumitech.companies', 'TRUNCATE') as truncate_company,
      has_database_privilege('postgres', 'CONNECT') as admin_database
    from pg_roles where rolname = current_user
  `);
  assert.equal(Object.keys(rows[0]).length, 10);
  assert.ok(Object.values(rows[0]).every((value) => value === false));
  const policies = await pool.query(`
    select relrowsecurity, relforcerowsecurity, pg_get_userbyid(relowner) as owner
    from pg_class join pg_namespace on pg_namespace.oid = pg_class.relnamespace
    where nspname = 'sumitech' and relname in ('companies', 'company_memberships', 'tenant_audit_events')
  `);
  assert.equal(policies.rowCount, 3);
  assert.ok(policies.rows.every((row) => row.relrowsecurity && row.relforcerowsecurity && row.owner === "sumitech_migrator"));
  await assert.rejects(withRollback((client) => client.query("create table sumitech.scope_probe (id integer)"), { role: "runtime" }), { code: "42501" });
  await assert.rejects(withRollback((client) => client.query("set role sumitech_migrator"), { role: "runtime" }), { code: "42501" });
  await assert.rejects(pool.query("select id from sumitech.user_identities"), { code: "42501" });
});

test("missing and malformed tenant context deny tenant reads and writes", async () => {
  for (const tenant of [null, "invalid", ""]) {
    await withRollback(async (client) => {
      if (tenant !== null) await setTenant(client, tenant);
      assert.equal((await client.query("select id from sumitech.companies")).rowCount, 0);
      assert.equal((await client.query("select id from sumitech.company_memberships")).rowCount, 0);
      assert.equal((await client.query("select id from sumitech.tenant_audit_events")).rowCount, 0);
      await assert.rejects(client.query(insertMembership, [tenantA.id, testMembershipId, spareUser]), { code: "42501" });
    });
  }
  assert.equal(await runtime.withTenantTransaction(null, tenantA.id, "view", () => assert.fail()), null);
  assert.equal(await runtime.withTenantTransaction({ id: randomUUID(), sessionId: randomUUID() }, tenantA.id, "view", () => assert.fail()), null);
  await withRollback(async (client) => {
    await setTenant(client, tenantA.id);
    assert.equal((await client.query("select id from sumitech.companies")).rowCount, 0);
    await assert.rejects(client.query(insertMembership, [tenantA.id, testMembershipId, spareUser]), { code: "42501" });
  }, { role: "runtime" });
});

test("valid tenant context confines reads, updates and deletes to that tenant", async () => {
  for (const [local, foreign] of [[actorA, actorB], [actorB, actorA]]) {
    await withRollback(async (client) => {
      await setTenant(client, local.tenantId);
      assert.deepEqual((await client.query("select id from sumitech.companies")).rows.map(({ id }) => id), [local.tenantId]);
      assert.deepEqual(tenantIds((await client.query("select tenant_id from sumitech.company_memberships")).rows), [local.tenantId]);
      assert.equal((await client.query("update sumitech.company_memberships set state = 'suspended' where tenant_id = $1", [foreign.tenantId])).rowCount, 0);
      assert.equal((await client.query("delete from sumitech.company_memberships where tenant_id = $1", [foreign.tenantId])).rowCount, 0);
    });
  }
});

test("the write policy rejects foreign inserts and changing a row's tenant", async () => {
  for (const [query, parameters] of [
    [insertMembership, [tenantB.id, testMembershipId, spareUser]],
    ["update sumitech.company_memberships set tenant_id = $1 where tenant_id = $2 and id = $3", [tenantB.id, tenantA.id, testMembershipId]],
  ]) {
    await withRollback(async (client) => {
      await setTenant(client, tenantA.id);
      await client.query(insertMembership, [tenantA.id, testMembershipId, spareUser]);
      await assert.rejects(client.query(query, parameters), { code: "42501" });
    });
  }
});

test("tenant-aware keys allow a shared identity while rejecting cross-tenant audit actor references", async () => {
  const memberships = await backup.query("select tenant_id from sumitech.company_memberships where user_id = $1 order by tenant_id", [actorA.userId]);
  assert.deepEqual(tenantIds(memberships.rows), fixtureTenants);
  await withRollback(async (client) => {
    await setTenant(client, tenantA.id);
    await assert.rejects(insertAudit(client, tenantA.id, actorB.id), { code: "23503" });
  });
  await withRollback(async (client) => {
    await setTenant(client, tenantB.id);
    await assert.rejects(insertAudit(client, tenantA.id, actorB.id), { code: "42501" });
  });
});

test("tenant context clears on the same pooled connection after commit and rollback", async () => {
  const begin = await migration.query("select pg_backend_pid() as pid");
  const initialPid = begin.rows[0].pid;
  for (const [id, end] of [[tenantA.id, "commit"], [tenantB.id, "rollback"]]) {
    const client = await migration.connect();
    try {
      await client.query("begin");
      await setTenant(client, id);
      const { rows } = await client.query("select pg_backend_pid() as pid, id from sumitech.companies");
      assert.deepEqual(rows, [{ pid: initialPid, id }]);
      await client.query(end);
    } finally {
      await client.query("rollback");
      client.release();
    }
    const result = await migration.query(`
      select pg_backend_pid() as pid, sumitech.current_tenant_id() as tenant,
        (select count(*)::int from sumitech.companies) as visible_count
    `);
    assert.deepEqual(result.rows, [{ pid: initialPid, tenant: null, visible_count: 0 }]);
  }
});

test("runtime and backup roles cannot rewrite or delete audit history", async () => {
  for (const query of [
    "update sumitech.tenant_audit_events set action = 'probe' where false",
    "delete from sumitech.tenant_audit_events where false",
  ]) {
    await withRollback(async (client) => {
      await setTenant(client, tenantA.id);
      await assert.rejects(client.query(query), { code: "42501" });
    }, { role: "runtime" });
    await assert.rejects(backup.query(query), { code: "42501" });
  }
  const target = await backup.query(localTargetQuery);
  assertLocalDatabaseTarget("backup", target.rows[0]);
  assert.deepEqual((await backup.query("select id from sumitech.companies where id = any($1) order by id", [fixtureTenants])).rows.map(({ id }) => id), fixtureTenants);
  await assert.rejects(insertAudit(backup, tenantA.id, actorA.id), { code: "42501" });
  const sequence = "sumitech_migrations.__drizzle_migrations_id_seq";
  assert.ok((await backup.query("select last_value from sumitech_migrations.__drizzle_migrations_id_seq")).rows[0].last_value);
  await assert.rejects(backup.query("select nextval($1)", [sequence]), { code: "42501" });
});

test("a critical synthetic membership change and its audit event commit or roll back together", async () => {
  const original = await backup.query("select state " + byTenantMembership, [tenantA.id, actorA.id]);
  const previous = original.rows[0].state;
  const next = previous === "active" ? "suspended" : "active";
  const change = (client, state) => client.query("update sumitech.company_memberships set state = $1 where tenant_id = $2 and id = $3",
    [state, tenantA.id, actorA.id]);
  const committedId = await withTransaction(async (client) => {
    await setTenant(client, tenantA.id);
    assert.equal((await change(client, next)).rowCount, 1);
    return (await insertAudit(client, tenantA.id, actorA.id)).rows[0].id;
  }, { commit: true });

  const rejectedId = randomUUID();
  await assert.rejects(withTransaction(async (client) => {
    await setTenant(client, tenantA.id);
    assert.equal((await change(client, previous)).rowCount, 1);
    await insertAudit(client, tenantA.id, actorB.id, rejectedId);
  }, { commit: true }), { code: "23503" });

  const persisted = await backup.query("select state " + byTenantMembership, [tenantA.id, actorA.id]);
  assert.equal(persisted.rows[0].state, next);
  const events = await backup.query("select id, actor_membership_id, event_time, recorded_at from sumitech.tenant_audit_events where id in ($1, $2)",
    [committedId, rejectedId]);
  assert.equal(events.rowCount, 1);
  assert.equal(events.rows[0].id, committedId);
  assert.equal(events.rows[0].actor_membership_id, actorA.id);
  assert.equal(events.rows[0].event_time.toISOString(), "2026-12-15T12:00:00.000Z");
  assert.ok(events.rows[0].recorded_at instanceof Date);
  await withRollback(async (client) => {
    await setTenant(client, tenantB.id);
    assert.equal((await client.query("select id from sumitech.tenant_audit_events where id = $1", [committedId])).rowCount, 0);
  });
});
