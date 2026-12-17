import { randomBytes, randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { assertLocalDatabaseTarget, localTargetQuery } from "../.cache/m032-db/connection.js";

export async function provisionSyntheticCompanies(pool) {
  const namespace = randomBytes(6).toString("hex");
  const users = Object.fromEntries(
    ["alpha", "beta", "both", "none", "suspended", "disabled"].map((kind) => [kind, {
      id: randomUUID(),
      email: `company-${kind}-${namespace}@sumitech.test`,
      password: randomBytes(24).toString("base64url"),
    }]),
  );
  const companies = {
    alpha: { id: randomUUID(), name: "Company Alpha", status: "active" },
    beta: { id: randomUUID(), name: "Company Beta", status: "active" },
    gamma: { id: randomUUID(), name: "Company Gamma", status: "suspended" },
  };
  const memberships = {
    alpha: [
      { user: "alpha", owner: true, state: "active" },
      { user: "both", owner: true, state: "active" },
      { user: "suspended", owner: false, state: "suspended" },
      { user: "disabled", owner: false, state: "active" },
    ],
    beta: [
      { user: "beta", owner: true, state: "active" },
      { user: "both", owner: false, state: "active" },
      { user: "suspended", owner: false, state: "active" },
      { user: "disabled", owner: false, state: "active" },
    ],
    gamma: [{ user: "both", owner: true, state: "active" }],
  };
  const client = await pool.connect();
  try {
    assertLocalDatabaseTarget("migration", (await client.query(localTargetQuery)).rows[0]);
    await client.query("begin");
    for (const [kind, user] of Object.entries(users)) {
      await client.query("insert into sumitech.user_identities (id) values ($1)", [user.id]);
      await client.query(`
        insert into sumitech_auth.users (id, name, email, "emailVerified", disabled_at)
        values ($1, $2, $3, true, case when $4 then statement_timestamp() end)
      `, [user.id, "Synthetic " + kind + " reviewer", user.email, kind === "disabled"]);
      await client.query(`
        insert into sumitech_auth.accounts ("userId", "accountId", "providerId", password)
        values ($1, $2, 'credential', $3)
      `, [user.id, user.id, await hashPassword(user.password)]);
    }
    for (const [kind, company] of Object.entries(companies)) {
      await client.query("select set_config('sumitech.tenant_id', $1, true)", [company.id]);
      await client.query("insert into sumitech.companies (id, name) values ($1, $2)", [company.id, company.name]);
      for (const membership of memberships[kind]) {
        membership.id = randomUUID();
        await client.query(`
          insert into sumitech.company_memberships (tenant_id, id, user_id, state, is_owner)
          values ($1, $2, $3, $4, $5)
        `, [company.id, membership.id, users[membership.user].id, membership.state, membership.owner]);
      }
      await client.query("update sumitech.companies set status = $1 where id = $2", [company.status, company.id]);
    }
    await client.query("commit");
    return { users, companies, memberships };
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}
