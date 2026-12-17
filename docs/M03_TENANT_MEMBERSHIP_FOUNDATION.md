# M03.4 tenant and company membership foundation

The local implementation uses the approved PostgreSQL and Better Auth foundation. M03.3 was synchronized at `a8cdff1f0f9f508fe4c9246f0812a421f78c8d41` before M03.4 began. The owner approved M03.4 after the final manual tests. [M03 work breakdown](M03_IMPLEMENTATION_PLAN.md)

## Identity, company, and ownership

- The Better Auth user UUID is a foreign key to the application-owned global identity UUID. Credentials and global disablement live in the authentication schema. Email remains a sign-in attribute. Memberships join the stable identity UUID to a company UUID independently of authentication.
- A company has an immutable internal ID, name, lifecycle, creation time, and update time. The existing Cedar and Pine database fixtures enter the new model as drafts. Local provisioning creates a draft and assigns its owner before activation. Active companies can serve authorized members. Draft and suspended companies stay out of authenticated lists and views.
- A company has at most one membership for each global user. A membership has its own ID, timestamps, state, and an ownership marker. Suspending one membership leaves the account and other memberships available. Removing a membership sets a removal time and keeps the original row and audit references. An identity invitation continues to establish only the account. Future company invitations will require their own authorized membership workflow.
- Active and suspended companies must retain at least one active owner whose global account is verified and enabled. A deferred constraint checks the final transaction, so owner assignment and activation can commit together. Rare changes to ownership eligibility serialize through one versioned PostgreSQL row. An operation that would leave a company without an eligible owner rolls back, including global disablement when a replacement owner is required first. The deliberate global serialization point can be revisited alongside later administrative workload and ownership transfer requirements. [PostgreSQL locking](https://www.postgresql.org/docs/18/explicit-locking.html)

## Trusted tenant context

1. The server verifies the Better Auth session with its existing restricted authentication connection. It takes the identity and session UUIDs from trusted server state.
2. The runtime checkout verifies the expected loopback database and login. The server allows only the directory, company view, and company selection operations in this milestone. A route identifier is a requested selector.
3. On the same PostgreSQL transaction, the database rechecks the verified and enabled account, current session, eligible company, and active membership. Shared locks on the account, session, company, and membership remain held through the authorized read or audited selection. The transaction sets a local tenant and session context after those checks.
4. The runtime can project the company's ID and name through forced row-level security. The RLS predicate requires the matching context, active company and membership, current session, and enabled account. Commit and rollback clear the local context before pool reuse.

A protected operation already holding the required row locks can finish before a conflicting revocation commits. A request after committed revocation cannot retain the previous scope. HTTP responses use private, noncached data. Company destination IDs stay in the individual URLs. The client skips company prefetch and revalidates pages restored from browser back-forward cache. [PostgreSQL row security](https://www.postgresql.org/docs/18/ddl-rowsecurity.html) · [Next.js auth boundary](https://nextjs.org/docs/app/guides/authentication) · [Better Auth database sessions](https://better-auth.com/docs/concepts/session-management)

## Migration and privileges

| File or principal | Verified design |
| --- | --- |
| `db/membership-bootstrap.sql` | Adds a non-login, non-inheriting guard role to the verified loopback cluster. The migration role can assign function ownership. Application logins have no membership in the guard role. |
| `0004_company_membership.sql` | Adds company lifecycle, immutable relationships, membership state and ownership, deferred owner validation, and append-only lifecycle and access audit. |
| `0005_trusted_company_access.sql` | Adds the scoped lookup and access functions, restricts the existing runtime role, and replaces tenant-ID-only runtime policy with session and membership verification. |
| `sumitech_membership_guard` | Owns reviewed security-definer functions with explicit search paths and qualified object names. It has narrowly granted reads, row-lock rights and audit inserts. It cannot log in, bypass RLS, or create application objects after migration. |
| `sumitech_runtime` | Can call the reviewed lookup and authorization functions and read company ID and name under RLS. Direct account, session, membership and audit table access and tenant writes are denied. |
| `sumitech_auth` | Continues to manage authentication with no tenant table reads. Company requests use the separate runtime role. |
| `sumitech_migrator` and `sumitech_backup` | Retain their guarded migration and logical recovery responsibilities. Only the local operator and verification tools use these credentials. |

The M03.2 tests run forced-RLS write probes through the migration test connection. Independent runtime tests exercise authenticated RLS and the intentionally revoked writes. The first four SQL migration files remain byte-for-byte unchanged. [Security-definer function guidance](https://www.postgresql.org/docs/18/sql-createfunction.html)

## Audit

PostgreSQL records company creation and lifecycle changes, membership creation, suspension, reactivation and removal, and ownership changes in the same transaction. Local provisioning supplies the actual local-operator context without inventing a company membership for that operator. A successful company selection records the authenticated global identity and its matching company membership in the scoped read transaction. Denials with a verified principal record only that principal and a generic authentication outcome. The audit table retains no session ID, token, password, requested foreign company, or unnecessary personal data. Runtime clients cannot update or delete existing events. [Audit requirements](AUDIT_TRAIL.md)

## Company selection and local review

Start the approved local PostgreSQL cluster before the preview. From the repository root, run the membership role bootstrap once as the local PostgreSQL operator. Its command uses the `$pgBin` and `$pgEndpoint` variables from the database guide. [Database setup](M03_DATABASE_FOUNDATION.md#windows-setup)

```powershell
& (Join-Path $pgBin 'psql.exe') -X @pgEndpoint -U sumitech_local_admin -d postgres -W -f db/membership-bootstrap.sql
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run tenant:seed
npm.cmd run dev:auth
```

The existing `dev:auth` command starts localhost port 3061. It passes only the runtime database URL from the database configuration. The isolated review preview on port 3064 runs separately from the M02 workspace on port 3000. The seed command prints a path under ignored `.cache/m034-review` for newly generated synthetic credentials. Use the role names in that file to choose a review account.

| Review account | Expected company directory |
| --- | --- |
| `alpha` | Company Alpha |
| `beta` | Company Beta |
| `both` | Company Alpha and Company Beta. Company Gamma is suspended. |
| `none` | No active company access |
| `suspended` | Company Beta. The Company Alpha membership is suspended. |
| `disabled` | Generic sign-in rejection |

From the account page, open **Your companies**. Select Company Alpha in one tab and Company Beta in another with the `both` account. Each tab keeps its company URL. With the `alpha` account, open the Beta URL to check the generic unavailable state. Screens and APIs in the production build reject the local company preview. No registration, platform administration, customer administration, billing, or business module interface is introduced in M03.4. The authenticated workspace remains assigned to M03.9.

To run the tenant regressions while the development preview is running, use `npm.cmd run test:tenant`. For the isolated review instance, set `SUMITECH_AUTH_ORIGIN=http://localhost:3064` in the test shell. To repeat `npm.cmd run test:auth` there, also set `SUMITECH_TEST_AUTH_INBOX=.cache/m034-preview/.cache/m033-inbox`.

The running review instance has a prepared synthetic account set in `.cache/m034-review/3bb1aff5-9741-43ad-aa95-9e0c5e043c62.json`. Its Company Alpha and Company Beta IDs can be used to open the corresponding destinations under `/account/companies/`. Those URLs still require current membership.

## Verification and release gates

| Area | Evidence |
| --- | --- |
| Tenant security and concurrency | All 11 tenant tests passed. They exercised scoped listings, unauthorized and forged selectors, invalid global and membership state, URL-specific tabs, scoped row reads, runtime write restrictions, tenant-aware foreign keys, pool reuse, in-flight revocation, concurrent last-owner protection, and audit attribution and rollback. |
| Existing functionality | All 15 authentication tests passed on the company review preview against the migrated database. A separate run passed the invitation and concurrent-reset regressions again. The nine database foundation and 72 application regressions passed. The isolated production build served all 24 registered workspace destinations. Local authentication and company preview routes returned 404 in production. |
| Browser review | The final run passed 25 company Chromium checks with no console warnings or errors. Five axe-core scans found zero violations. See the final owner review below for the automated evidence and manual review status. |
| Compiler and dependencies | ESLint, strict TypeScript, and the Webpack/WASM production build passed. npm reported zero known vulnerabilities including development dependencies. The dependency lockfile is unchanged. |
| Migration replay | The active loopback database accepted the forward migrations and an idempotent rerun. A fresh database named `sumitech_m034_replay_20261216211750581` applied all six migrations, matched the checked-in hashes, and replayed without duplicate entries. |
| Logical recovery | The restricted backup role produced a 134,694-byte archive from a consistent database snapshot. Restored into `sumitech_m034_restore_20261216212455747`, a separate disposable database in the existing cluster. The digest matched the source across 14 tables, including 11 companies, 29 memberships, 108 company audit events, and six migrations, plus policies, constraints, function ownership, grants, forced RLS, and ledger sequence state. The restored database has the existing cluster role definitions. |

The archive SHA-256 is `e08448e453c494ea5b46d078d4ee8d1b99f5984cd77980c2812fac60676bc078`. The matching database snapshot SHA-256 is `c79eb87bcdc595d6b725ef4659a55cd6eef02ad5851fc5a02e3065aaf2457029`. Both values and the table counts are recorded in the ignored local recovery evidence. The active database remained the source throughout the recovery drill.

The local acceptance checks cover the current identity and directory operations. Detailed permission grants and delegation, company and platform administrative controls, privileged MFA, production recovery objectives, and hosted security remain future verification areas. An early concurrent password-reset run returned a generic HTTP 503 for one request while the competing request reset the password. The trace located the timeout at checkout from the local credential lock pool. That pool still permits two connections and now allows a 15-second checkout wait when delivery and reset operations overlap. The synthetic inbox now publishes verification and reset messages only after the file is fully written. [PostgreSQL client pool documentation](https://node-postgres.com/apis/pool#poolconnect)

## December 17, 2026 owner review and refinements

The owner verified simultaneous access to Company Alpha and Company Beta in separate tabs with the same `both` identity. The owner also confirmed the expected behavior when using different accounts in a shared browser session and passed all final manual tests, including the accessibility review with Windows Narrator.

A direct 404 from `notFound()` on the installed Next.js version sends an error shell and mounts the unavailable screen in the browser. React warned when that mount encountered executable appearance scripts intended for the initial HTML. The normal document still runs theme repair and density initialization before hydration and uses `next-themes` for light, dark, and system settings. In the 404 browser mount, a layout effect prepares stored preferences before the same provider mounts. The provider's script is inert on that path. [Next.js rendering issue](https://github.com/vercel/next.js/issues/99287) · [React script reference](https://react.dev/reference/react-dom/components/script)

The tenant regression now checks that denied GETs return HTTP 404 with `no-store` and generic copy. Foreign, suspended, missing, and malformed selectors disclose no company name. Denied POSTs retain their neutral 404 response. The company authorization and authentication code paths continue to govern the response. The framework's 404 shell still requires JavaScript to display the unavailable screen.

The final rerun passed 15 authentication, 11 tenant, nine database foundation, and 72 application regressions. ESLint, strict TypeScript, and the Webpack production build passed. All 24 production workspace destinations returned 200, and all eight gated or unknown route probes returned 404. The production workspace passed 88 Chromium checks with no browser issues. Separate checks passed for blocked browser storage and malformed appearance preferences.

### Automated company accessibility and browser verification

- All 25 Chromium checks passed with a clean console. The accessibility tree exposed the main landmark, page headings, named company buttons and recovery links, and the no-access status. Tab reached company selection and denial recovery with visible focus. Enter activated both controls.
- axe-core 4.14.1 reported zero violations and zero incomplete rules for the tagged WCAG checks on the desktop company directory, the dark directory at 390 px, the company detail page, the denial page, and the empty state.
- Dark theme and compact density applied on a normal document while the hydration chunks were blocked. A denial restored system appearance and compact density after clearing a malformed theme value.
- Alpha and Beta retained separate contexts on reload in two tabs. After the sign-in changed to `alpha`, reloading the previous Beta tab returned the generic denial.
- Six updated screenshots are in the ignored `.cache/m034-refinement-screenshots` directory.

### Manual screen-reader verification

Use a screen reader to verify the spoken output on the local review preview. [Windows Narrator guide](https://support.microsoft.com/en-us/accessibility/windows/narrator/complete-guide-to-narrator)

| Flow | Expected announcements and navigation |
| --- | --- |
| Directory and company view with `both` | A main landmark and **Your companies** heading. Tab reaches **Open Company Alpha** and **Open Company Beta** with distinct names. Enter opens the selected company's heading and **Switch company** link. |
| Denial with `alpha` using the Company Beta URL | **Company unavailable**, the recovery instruction, and the **Your companies** link in reading order. Enter on the link returns to the directory. |
| Directory with `none` | **Your companies**, **Your account has no active company access**, and **Back to account**. |

The owner reported passing the manual Windows Narrator and accessibility review. This is owner-reported evidence. Specific browser and Narrator versions were not supplied.

## Acceptance status

| Criterion | Status |
| --- | --- |
| Stable global identity and independent company memberships | Verified with the single-company, multi-company, and no-membership accounts. |
| Company and membership lifecycle, retained history, and last-owner protection | Verified in PostgreSQL, including simultaneous owner changes and rollback. |
| Server-authorized tenant context, database isolation, and least privilege | Verified with the runtime login, scoped transactions, denied cross-company access, revocation, and reused connections. |
| Company selection, tab independence, and neutral denial | The owner verified separate company tabs and changing accounts. Automated HTTP and Chromium checks verified neutral denial. |
| Audit attribution, scope, and atomicity | Verified for provisioning, membership and ownership changes, authorized selection, and recorded denials. |
| Reproducible migrations, restricted backup, and isolated recovery | Verified with a fresh replay and a matching restore. |
| Existing functionality and accessible company screens | Regression suites, keyboard checks, accessibility-tree checks, and automated rules scans passed. The owner passed the manual Narrator review and approved M03.4. |

## Repository inventory

The M03.4 closure includes the 22 modified files and 14 new files below. Database backups, evidence, credentials, and screenshots are ignored local files.

| Git status | Paths |
| --- | --- |
| Modified documentation | `README.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, `docs/DEVELOPMENT_LOG.md`, `docs/M03_DATABASE_FOUNDATION.md`, `docs/M03_IMPLEMENTATION_PLAN.md`, `docs/ROADMAP.md`, `docs/SECURITY.md`, `docs/THREAT_MODEL.md` |
| Modified application and tooling | `db/migrations/meta/_journal.json`, `package.json`, `scripts/m033-preview.mjs`, `src/app/account/page.tsx`, `src/app/layout.tsx`, `src/components/theme-provider.tsx`, `src/lib/density.ts`, `src/lib/theme.ts`, `src/server/auth/local-mail.ts`, `src/server/auth/runtime.ts`, `src/server/db/connection.ts`, `src/server/db/index.ts`, `tests/database.test.mjs` |
| New database and tooling | `db/membership-bootstrap.sql`, `db/migrations/0004_company_membership.sql`, `db/migrations/0005_trusted_company_access.sql`, `scripts/m034-fixtures.mjs`, `scripts/m034-seed.mjs` |
| New routes and access module | `src/app/account/companies/[companyId]/page.tsx`, `src/app/account/companies/layout.tsx`, `src/app/account/companies/not-found.tsx`, `src/app/account/companies/page.tsx`, `src/app/api/companies/[companyId]/select/route.ts`, `src/features/auth/refresh-company-context.tsx`, `src/server/companies/access.ts` |
| New tests and report | `tests/tenant-membership.test.mjs`, `docs/M03_TENANT_MEMBERSHIP_FOUNDATION.md` |
