# M03.2 PostgreSQL database foundation

M03.2 is owner-approved after local verification with synthetic data. The workspace preview uses its M02 fixtures. Verified identity, membership authorization, authenticated workspace integration, and production recovery have their own acceptance gates. [M03 implementation plan](M03_IMPLEMENTATION_PLAN.md)

## Windows setup

On December 15, 2026, the local host had Node.js 24.18.0, npm 11.16.0 and no existing PostgreSQL installation. The official PostgreSQL 18.7 x64 Windows binary archive ran under a standard Windows account. The archive SHA-256 matched the publisher's value and the `postgres.exe` signature verified. The managed command sandbox could not create the PostgreSQL child token. Starting the same binaries from a normal standard-user Windows PowerShell session worked. No Windows service, administrator elevation, security-policy change, WSL, Docker, hosted infrastructure, or paid service was needed. [PostgreSQL Windows downloads](https://www.postgresql.org/download/windows/) · [EDB binary archives](https://www.enterprisedb.com/download-postgresql-binaries) · [Publisher checksum](https://get.enterprisedb.com/postgresql/postgresql-18.7-4-windows-x64-binaries.zip.sha256)

From the repository root, use `npm.cmd ci`. For a **new** setup, extract the verified archive so the `pgsql\bin` directory is under `.cache\m032-postgresql-18.7\distribution`. Use the variables below for both first-time setup and routine commands. The verified development cluster already exists in `local\data`. Configure a fresh cluster only if that data directory is absent.

```powershell
$pgRoot = Join-Path (Get-Location).Path '.cache\m032-postgresql-18.7'
$pgBin = Join-Path $pgRoot 'distribution\pgsql\bin'
$pgLocal = Join-Path $pgRoot 'local'
$pgData = Join-Path $pgLocal 'data'
$pgEndpoint = @('-h', '127.0.0.1', '-p', '55432')
```

For a fresh cluster, create the `local` parent directory, then run `initdb` with an operator password you store separately from the project credentials.

```powershell
if (Test-Path -LiteralPath $pgData) { throw 'The cluster directory already exists.' }
New-Item -ItemType Directory -Force -Path $pgLocal | Out-Null
& (Join-Path $pgBin 'initdb.exe') -D $pgData -U sumitech_local_admin --encoding=UTF8 --auth=scram-sha-256 -W
```

Before starting the fresh cluster, set these values in its `postgresql.conf`. Retain the loopback SCRAM host entries in `pg_hba.conf`. [initdb](https://www.postgresql.org/docs/18/app-initdb.html) · [Host-based authentication](https://www.postgresql.org/docs/18/auth-pg-hba-conf.html)

```conf
listen_addresses = '127.0.0.1'
port = 55432
cluster_name = 'sumitech_m032'
password_encryption = 'scram-sha-256'
timezone = 'UTC'
```

Start the cluster in the standard-user PowerShell session. If `status` shows it is already running, proceed directly to the identity check. If another process owns the port, resolve which process it is before starting. [pg_ctl reference](https://www.postgresql.org/docs/18/app-pg-ctl.html)

```powershell
& (Join-Path $pgBin 'pg_ctl.exe') status -D $pgData
& (Join-Path $pgBin 'pg_ctl.exe') start -D $pgData -l (Join-Path $pgLocal 'postgres.log') -w -t 30
& (Join-Path $pgBin 'psql.exe') -X @pgEndpoint -U sumitech_local_admin -d postgres -W -Atc "select current_setting('cluster_name'), host(inet_server_addr()), inet_server_port(), current_setting('password_encryption'), current_setting('TimeZone');"
```

Expect `sumitech_m032|127.0.0.1|55432|scram-sha-256|UTC`. For a fresh cluster only, run the bootstrap, then use the interactive `psql` session to set three distinct local role passwords with `\password sumitech_migrator`, `\password sumitech_runtime`, and `\password sumitech_backup`. Leave with `\q`. Keep credentials out of arguments, output, shell history, and Git.

```powershell
& (Join-Path $pgBin 'psql.exe') -X @pgEndpoint -U sumitech_local_admin -d postgres -W -f db/bootstrap.sql
& (Join-Path $pgBin 'psql.exe') -X @pgEndpoint -U sumitech_local_admin -d postgres -W
```

Copy [.env.example](../.env.example) to `.env.m032.local` only if that file does not exist. Keep `SUMITECH_DB_ENV=local-synthetic` and fill each URL with its corresponding role and percent-encoded password. Use the `postgresql` scheme, address `127.0.0.1`, port `55432`, and database `sumitech_dev_m032`, with no URL query or fragment. The three roles correspond to the migration, runtime, and backup variables. Tests need the runtime and backup credentials. The app preview needs none of these credentials.

Run the migration, seed, and database checks from the repository root.

On a new checkout with M03.3 migrations, create the dedicated authentication role first. [Authentication role setup](M03_AUTHENTICATION_FOUNDATION.md#local-test-process)

On a new checkout with M03.4 migrations, bootstrap the non-login membership guard before migration too. [Membership role setup](M03_TENANT_MEMBERSHIP_FOUNDATION.md#company-selection-and-local-review)

```powershell
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run test:database
```

The seed inserts two companies, a shared synthetic identity, a spare synthetic identity, and two memberships. Rerunning the seed preserves existing fixture rows and audit events. The database test suite commits a representative synthetic membership change and its audit event. It also checks that a failed mutation leaves both records unchanged. Expect the committed audit count to grow with successful test runs.

After local database work, close interactive sessions and stop this cluster with the data directory as the target. Fast shutdown rolls back open transactions and preserves the data directory.

```powershell
& (Join-Path $pgBin 'pg_ctl.exe') stop -D $pgData -m fast -w -t 30
```

## Schema and tooling

| Item | Local implementation |
| --- | --- |
| `db/bootstrap.sql` | Creates the dedicated database and three project roles on the verified loopback cluster and removes broad default access. |
| `0000_foundation.sql` | Adds companies, user identity references, company memberships, tenant audit events, grants, and row-level policies. The audit actor foreign key includes the tenant key. |
| `0001_backup_ledger_sequence.sql` | Lets the backup role read the migration ledger sequence state for a complete logical dump. |
| `sumitech_migrations.__drizzle_migrations` | Records applied migrations. The CLI serializes migration and seed operations and checks the applied ledger against the checked-in hashes. SQL checkout line endings are pinned to LF. |

The owner approved Drizzle ORM 0.45.4 for versioned SQL migrations and the seed CLI and node-postgres 8.23.1 with `@types/pg` 8.23.1 for the typed server boundary. Importing Drizzle into the TypeScript schema probe produced 70 upstream declaration diagnostics with the repository's strict settings, including missing optional adapter types. Keeping Drizzle in the JavaScript CLI preserves `strict: true` and `skipLibCheck: false`. Production deployment remains a separate decision. [Drizzle migration reference](https://orm.drizzle.team/docs/migrations) · [node-postgres transactions](https://node-postgres.com/features/transactions)

| Role | Access |
| --- | --- |
| `sumitech_local_admin` | Dedicated local PostgreSQL operator for bootstrap and recovery. Keep out of app configuration. |
| `sumitech_migrator` | Owns the project database and applies reviewed schema changes. The seed uses forced tenant policies. |
| `sumitech_runtime` | Restricted read and write grants without ownership or RLS bypass. No direct identity-table access, audit updates or deletions, or schema management. |
| `sumitech_backup` | Read grants on the project tables and ledger, with `BYPASSRLS` for full logical dumps. Keep separate from runtime. |

The server-only API verifies the database target and role on checkout. It binds a checked tenant ID through a parameterized transaction-local setting and uses the same pooled connection for all transactional work. Missing or invalid scope fails closed. Forced RLS on companies, memberships, and tenant audit events fences tenant rows. Future trusted server authorization must establish identity, active membership, and permission before calling this API. A shared login with unrestricted SQL can set its own tenant context. The application must keep credentials, raw SQL access, and scope issuance trusted.

The audit table stores event ID, company, actor membership, action, entity type and ID, event time, and record time. Time columns use `timestamptz` with UTC configured for presentation. Runtime grants allow appending scoped events and reading authorized tenant rows. Operational history, company audit, and platform administrative logs retain their separate requirements. [Audit trail requirements](AUDIT_TRAIL.md)

## Backup, restore, and migration recovery

Use the same verified loopback endpoint. Finish seed and test writes before taking a comparison snapshot. Use a fresh dump name under the ignored `local` directory. Enter the backup role password when prompted, then use the local database operator for the disposable database. Run these steps in order, continuing after each successful command.

```powershell
$restoreDb = 'sumitech_restore_' + [DateTime]::UtcNow.ToString('yyyyMMddHHmmssfff', [Globalization.CultureInfo]::InvariantCulture)
if ($restoreDb -cnotmatch '^sumitech_restore_[0-9]{17}$') { throw 'Unexpected restore database name.' }
$archive = Join-Path $pgLocal "$restoreDb.dump"
if (Test-Path -LiteralPath $archive) { throw 'The backup archive already exists.' }
& (Join-Path $pgBin 'pg_dump.exe') @pgEndpoint -U sumitech_backup -W -Fc -f $archive sumitech_dev_m032
& (Join-Path $pgBin 'createdb.exe') @pgEndpoint -U sumitech_local_admin -W --template=template0 --owner=sumitech_migrator $restoreDb
& (Join-Path $pgBin 'psql.exe') -X @pgEndpoint -U sumitech_local_admin -W -d postgres -v ON_ERROR_STOP=1 -c "REVOKE ALL ON DATABASE $restoreDb FROM PUBLIC;"
& (Join-Path $pgBin 'pg_restore.exe') @pgEndpoint -U sumitech_local_admin -W --exit-on-error --single-transaction --dbname=$restoreDb $archive
```

Compare ordered table rows and ledger entries, sequence state, table grants and owners, row-level policies, and foreign keys before accepting a restore. The drill used a separate database in the existing cluster, where role definitions already existed. A restore to a fresh cluster requires provisioning the expected roles and owners first. Preserve the active development database and supply only a fresh disposable database to `pg_restore`. [pg_dump reference](https://www.postgresql.org/docs/18/app-pgdump.html) · [pg_restore reference](https://www.postgresql.org/docs/18/app-pgrestore.html)

Before a migration, take a backup and retain its checksum. If a migration fails, inspect the target, role, and ledger. Correct an unapplied migration and retry after checking that its transactional changes rolled back. If a recorded migration needs correction, keep its original bytes and apply a reviewed forward migration. Rehearse recovery into a separate database and compare data and security before any owner-authorized recovery affecting an active environment.

Production point-in-time recovery would require PostgreSQL base backups and continuous WAL archiving, protected backup storage, monitoring, and restore drills that measure the approved RPO and RTO targets. The M03.2 logical restore verifies local feasibility. Production retention, automation, and timing remain open. [PostgreSQL point-in-time recovery](https://www.postgresql.org/docs/18/continuous-archiving.html) · [SumiTech data protection targets](DATA_PROTECTION.md#provisional-production-objectives)

## Verification on December 15, 2026

| Acceptance area | Result |
| --- | --- |
| Connectivity, migrations, and seed | Verified role and cluster identity on loopback. Applied the initial schema to the new database and applied the incremental backup grant. Reran migrations and seed with two ledger entries and two seeded memberships. |
| Tenant isolation and audit | Nine tests passed, including bad and missing scope, denied cross-tenant reads and writes, tenant-aware foreign keys, role restrictions, same-connection isolation after commit and rollback, and atomic membership and audit changes. |
| Local backup and restore | Restored as `sumitech_restore_20261215222425952`. The source and restored databases matched across two companies, two identities, two memberships, three audit events, and two migration entries, as well as ledger sequence state, owners, grants, forced RLS, policies, constraints, and the tenant function. |
| Restore evidence | The 16,636-byte archive SHA-256 was `992fc31a2936079eb4e438fd3f472db2be778ff1d00ec25be6e7a3f0891c59d6`. The matching ordered snapshot SHA-256 was `f8e9894a06eef22d1bf36baacd4c13abf1e28ceeaeec22589597bc0ae339c639`. The archive and evidence JSON are in the ignored local directory. |
| Existing app and quality checks | 72 application regressions, ESLint, strict TypeScript, and the isolated Webpack/WASM production build passed. npm reported zero known vulnerabilities including development dependencies. All 24 registered production destinations returned 200. The production Showcase page and React Server Component requests returned 404. Chromium passed 88 assertions and reported zero browser warnings, errors, or script failures. |
| Repository and shutdown | Git whitespace, local documentation links, and credential-pattern checks passed. The PostgreSQL cluster stopped cleanly after verification, and the development workspace still returned HTTP 200. |
| Owner decisions | The owner approved M03.2 and the hybrid database tooling. Production authentication, authorization, hosting, database access design, recovery automation and objectives still await their approved stages. |
