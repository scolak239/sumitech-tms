import { Pool, type PoolClient } from "pg";

const localDatabase = "sumitech_dev_m032";
const localCluster = "sumitech_m032";
const localAddress = "127.0.0.1";
const localPort = 55432;

const connections = {
  runtime: { variable: "SUMITECH_DB_RUNTIME_URL", role: "sumitech_runtime" },
  migration: { variable: "SUMITECH_DB_MIGRATION_URL", role: "sumitech_migrator" },
  backup: { variable: "SUMITECH_DB_BACKUP_URL", role: "sumitech_backup" },
  auth: { variable: "SUMITECH_DB_AUTH_URL", role: "sumitech_auth" },
} as const;

type ConnectionKind = keyof typeof connections;

export function readLocalDatabaseUrl(kind: ConnectionKind, env = process.env) {
  const { variable, role } = connections[kind];
  if (env.SUMITECH_DB_ENV !== "local-synthetic") {
    throw new Error("The database foundation requires SUMITECH_DB_ENV=local-synthetic.");
  }
  const url = URL.parse(env[variable] ?? "");
  if (!url || !["postgresql:", "postgres:"].includes(url.protocol)
    || url.hostname !== localAddress || url.port !== String(localPort)
    || url.pathname !== "/" + localDatabase || url.username !== role
    || !url.password || url.search || url.hash) {
    throw new Error(`${variable} must provide the expected role and a password for the isolated loopback database.`);
  }
  return url.href;
}

export function openLocalDatabasePool(kind: ConnectionKind, maxConnections?: number) {
  const pool = new Pool({
    connectionString: readLocalDatabaseUrl(kind),
    max: maxConnections ?? (kind === "runtime" || kind === "auth" ? 4 : 1),
    connectionTimeoutMillis: 5_000,
    idleTimeoutMillis: 10_000,
  });
  pool.on("error", () => { console.error("An idle local database connection was closed."); });
  return pool;
}

export const localTargetQuery = `
  select current_database() as database, current_user as role, session_user as login,
    current_setting('cluster_name') as cluster, host(inet_server_addr()) as address, inet_server_port() as port
`;

export function assertLocalDatabaseTarget(kind: ConnectionKind, target: Record<string, unknown> | undefined) {
  const { role } = connections[kind];
  if (!target || target.database !== localDatabase || target.cluster !== localCluster
    || target.address !== localAddress || target.port !== localPort || target.role !== role || target.login !== role) {
    throw new Error("Unexpected local database or login role.");
  }
}

declare const verifiedTenant: unique symbol;
/** Issued by a trusted server authorization step in a later milestone. Never cast client input to this type. */
export type VerifiedTenantScope = Readonly<{ tenantId: string; [verifiedTenant]: true }>;

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
type ScopedTransaction = Pick<PoolClient, "query">;

export function createRuntimeDatabase() {
  const pool = openLocalDatabasePool("runtime");
  return {
    async withTenantTransaction<T>(scope: VerifiedTenantScope, work: (transaction: ScopedTransaction) => Promise<T>) {
      if (typeof scope?.tenantId !== "string" || !uuid.test(scope.tenantId)) {
        throw new Error("A verified tenant scope is required.");
      }
      const { tenantId } = scope;
      let client: PoolClient | undefined;
      let discard = false;
      try {
        client = await pool.connect();
        await client.query("begin");
        const target = await client.query(localTargetQuery);
        assertLocalDatabaseTarget("runtime", target.rows[0]);
        await client.query("select set_config('sumitech.tenant_id', $1, true)", [tenantId]);
        const company = await client.query<{ id: string }>("select id from sumitech.companies where id = $1", [tenantId]);
        if (!company.rows.length) throw new Error("Tenant scope unavailable.");
        const result = await work(client);
        const commit = await client.query("commit");
        if (commit.command !== "COMMIT") throw new Error("The transaction was rolled back.");
        return result;
      } catch {
        if (client) {
          try {
            await client.query("rollback");
          } catch {
            discard = true;
          }
        }
        throw new Error("The database operation could not be completed.");
      } finally {
        client?.release(discard);
      }
    },
    close: () => pool.end(),
  };
}
