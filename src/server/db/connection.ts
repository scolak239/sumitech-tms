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

export function openLocalDatabasePool(kind: ConnectionKind, maxConnections?: number, connectionTimeoutMillis = 5_000) {
  const pool = new Pool({
    connectionString: readLocalDatabaseUrl(kind),
    max: maxConnections ?? (kind === "runtime" || kind === "auth" ? 4 : 1),
    connectionTimeoutMillis,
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

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
type ScopedTransaction = Pick<PoolClient, "query">;
type CompanyPrincipal = Readonly<{ id: string; sessionId: string }>;
type Company = Readonly<{ id: string; name: string }>;
type CompanyOperation = "view" | "select";

export function createRuntimeDatabase() {
  const pool = openLocalDatabasePool("runtime");

  async function transaction<T>(work: (client: ScopedTransaction) => Promise<T>) {
    let client: PoolClient | undefined;
    let discard = false;
    try {
      client = await pool.connect();
      await client.query("begin");
      const target = await client.query(localTargetQuery);
      assertLocalDatabaseTarget("runtime", target.rows[0]);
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
  }

  return {
    async listCompanies(principal: CompanyPrincipal) {
      return transaction(async (client) => {
        const { rows } = await client.query<Company>(
          "select id, name from sumitech.list_permitted_companies($1, $2)", [principal.id, principal.sessionId],
        );
        return rows;
      });
    },
    async withTenantTransaction<T>(
      principal: CompanyPrincipal, selector: string, operation: CompanyOperation,
      work: (client: ScopedTransaction, company: Company) => Promise<T>,
    ) {
      if (!principal || !uuid.test(principal.id) || !uuid.test(principal.sessionId)) return null;
      const tenantId = uuid.test(selector) ? selector : null;
      return transaction(async (client) => {
        const { rows } = await client.query<{ permitted: boolean }>(
          "select sumitech.prepare_company_access($1, $2, $3, $4) as permitted",
          [principal.id, principal.sessionId, tenantId, operation],
        );
        if (!rows[0]?.permitted) return null;
        const company = await client.query<Company>("select id, name from sumitech.companies where id = $1", [tenantId]);
        if (!company.rows[0]) throw new Error("Company scope unavailable.");
        return work(client, company.rows[0]);
      });
    },
    close: () => pool.end(),
  };
}
