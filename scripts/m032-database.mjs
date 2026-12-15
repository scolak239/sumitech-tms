import console from "node:console";
import { argv } from "node:process";
import { sql } from "drizzle-orm";
import { readMigrationFiles } from "drizzle-orm/migrator";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { assertLocalDatabaseTarget, localTargetQuery, openLocalDatabasePool } from "../.cache/m032-db/connection.js";
import { actorA, actorB, sharedUser, spareUser, tenantA, tenantB } from "./m032-fixtures.mjs";

const migrationConfig = { migrationsFolder: "db/migrations", migrationsSchema: "sumitech_migrations" };
const command = argv[2];
if (command !== "migrate" && command !== "seed") throw new Error("Specify migrate or seed.");

async function applyMigrations(database) {
  const expected = readMigrationFiles(migrationConfig);
  const ledger = await database.execute(sql`
    select to_regclass('sumitech_migrations.__drizzle_migrations') is not null as present
  `);
  if (ledger.rows[0]?.present) {
    const applied = await database.execute(sql`
      select hash, created_at::text from sumitech_migrations.__drizzle_migrations order by created_at
    `);
    if (applied.rows.some((row, i) => {
      const migration = expected[i];
      return !migration || row.hash !== migration.hash || row.created_at !== String(migration.folderMillis);
    })) {
      throw new Error("The applied migration history differs from the checked-in migrations.");
    }
  }
  await migrate(database, migrationConfig);
}

async function seed(database) {
  await database.transaction(async (transaction) => {
    await transaction.execute(sql`
      insert into sumitech.user_identities (id) values (${sharedUser}), (${spareUser}) on conflict do nothing
    `);
    for (const [company, actor] of [[tenantA, actorA], [tenantB, actorB]]) {
      await transaction.execute(sql`select set_config('sumitech.tenant_id', ${company.id}, true)`);
      await transaction.execute(sql`
        insert into sumitech.companies (id, name) values (${company.id}, ${company.name}) on conflict do nothing
      `);
      await transaction.execute(sql`
        insert into sumitech.company_memberships (tenant_id, id, user_id, state)
        values (${actor.tenantId}, ${actor.id}, ${actor.userId}, ${actor.state}) on conflict do nothing
      `);
    }
  });
}

const pool = openLocalDatabasePool("migration");
try {
  const client = await pool.connect();
  try {
    const database = drizzle(client);
    const target = await client.query(localTargetQuery);
    assertLocalDatabaseTarget("migration", target.rows[0]);
    // Both commands serialize on this short-lived migration connection.
    await database.execute(sql`select pg_advisory_lock(3, 32)`);
    try {
      if (command === "migrate") await applyMigrations(database);
      else await seed(database);
    } finally {
      await database.execute(sql`select pg_advisory_unlock(3, 32)`);
    }
    console.log(`Local synthetic database ${command} succeeded.`);
  } finally {
    client.release(true);
  }
} catch {
  throw new Error(`The local synthetic database ${command} failed. Check the target, role and migration history.`);
} finally {
  await pool.end();
}
