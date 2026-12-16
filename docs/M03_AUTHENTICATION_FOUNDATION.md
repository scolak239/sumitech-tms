# M03.3 authentication and sessions

The local authentication foundation uses invitation-only synthetic accounts. Authentication verifies a global SumiTech identity. Company scope and tenant access still require server-side membership and authorization at their assigned milestones. The M02 workspace continues to serve synthetic fixtures independently of sign-in. [M03 implementation plan](M03_IMPLEMENTATION_PLAN.md)

## Library selection

The December 15, 2026 evaluation used the stable registry releases, official integration guides, and published advisory history.

| Candidate | Compatibility and trade-offs |
| --- | --- |
| Better Auth 1.7.30, MIT | App Router-compatible web integration, email/password, PostgreSQL sessions and revocation through the documented pg integration, and open-source TOTP and recovery code support. The stable release includes the vendor's November email OTP concurrency fix. SumiTech owns the local delivery, access, audit, and operating policies. [PostgreSQL adapter](https://better-auth.com/docs/adapters/postgresql) · [Session management](https://better-auth.com/docs/concepts/session-management) · [Advisories](https://github.com/better-auth/better-auth/security/advisories) |
| Auth.js, ISC | The supported Credentials provider is tied to JWT sessions. Supplying password storage, reset, and database revocation around that behavior would create an additional authentication layer. The vendor publishes fixes and maintains an advisory history. [Credentials provider](https://authjs.dev/reference/core/providers/credentials) · [Advisories](https://github.com/nextauthjs/next-auth/security/advisories) |
| SuperTokens, Apache 2.0 community Core with separately licensed enterprise code | Provides email/password and revocable sessions. The self-hosted integration adds a separately operated Core service, with some features subject to separate licensing. It conflicts with the approved single-application development approach. [Core license](https://github.com/supertokens/supertokens-core#license) · [Self-hosted deployment](https://supertokens.com/docs/deployment/self-host-supertokens) · [Advisories](https://github.com/supertokens/supertokens-core/security/advisories) |

Managed OpenID Connect also meets a future federation need. An Auth0-based integration would add an external identity dependency and require separately approved vendor terms, data handling, and cost. It is outside this local selection. [Auth0 OpenID Connect](https://auth0.com/docs/authenticate/protocols/openid-connect-protocol)

M03.3 selects Better Auth for credentials, password hashing, signed cookies, database sessions, and verification and recovery codes. Use its PostgreSQL adapter on the existing typed pg pool. Drizzle remains the checked-in SQL migration runner. The app exposes only its selected account operations, with input validation, an exact Origin check, and explicit handling of response cookies. No provider SDK, mail service, database server, or infrastructure was added.

Better Auth's published TypeScript declarations reference `bun:sqlite`. The complete Bun ambient declaration set conflicts with the repository's Next.js definitions. The project includes the SQLite-specific declaration from pinned MIT-licensed `bun-types` 1.4.5 as a type-check input. Strict mode and declaration checks remain enabled, and PostgreSQL operations execute on Node.js. The Bun runtime is unnecessary.

## Implemented behavior

- **Onboarding.** A controlled local operator issues an invitation for a synthetic `.test` address. Its 256-bit bearer credential expires after 24 hours, is stored as a SHA-256 digest, and can be revoked. Consuming it creates the app identity and credential within one audited transaction. The new user verifies their email before signing in. The invitation carries identity only, with no membership or privilege grant. The browser removes the invitation fragment from the address bar and keeps the token out of HTTP request URLs.
- **Passwords and recovery.** The app accepts 15–128 character passwords and uses Better Auth's maintained scrypt implementation. The login and recovery responses are generic across existing and unknown accounts. Eight-digit verification and reset codes expire after ten minutes, have five library-managed attempts, and are stored using keyed hashes. Password reset consumes the code and revokes existing sessions. Before production, evaluate an approved offline blocklist or the provider's prefix-based compromised-password check for both invitation acceptance and reset, including service failure behavior. [OWASP authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) · [Better Auth compromised-password integration](https://better-auth.com/docs/plugins/have-i-been-pwned)
- **Sessions.** A successful login creates a fresh database session. Without Remember me, the cookie is browser-session scoped and the database imposes a 24-hour absolute limit. Remember me persists the cookie for seven days. Both modes expire after 30 minutes of inactivity on authenticated requests. Every account read and protected action consults server state. Users can sign out, revoke their other sessions, or revoke all of their sessions. Account disablement invalidates sessions and pending codes. The account page shows only creation and last activity for the account's own sessions.
- **Cookies and web boundary.** The loopback HTTP preview uses host-only, HttpOnly, SameSite=Lax cookies. Secure cookies are configured for an HTTPS origin. Authentication pages and routes carrying local test data are gated to a configured loopback development process. Production TLS, cookie behavior, origin and trusted-proxy settings require hosted verification. Client-provided redirects, tenant IDs, membership, and roles carry no authority. [OWASP session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- **Abuse and privacy.** PostgreSQL enforces a global local limit and a separate per-address and operation limit with keyed address identifiers. Login permits six attempts in 15 minutes before throttling. Mail requests permit three in 15 minutes. A successful login clears its attempt bucket. Automatic expiry and the controlled operator unlock allow retry. The local process ignores forwarded IPs and omits raw IP and user agent from stored sessions. Production needs ingress-level abuse limits and monitoring configured around trusted proxy input.
- **Audit.** Authentication events have explicit global authentication scope. Their actor is the user when proven, with anonymous, local-operator, and system attribution where appropriate. Audit records include event ID, action, outcome, source, applicable identity IDs and timestamps. Critical account creation, session creation and termination, verification, and password writes are recorded by the owning transaction. Invitation issuance and revocation, login failure, reset and verification requests, limiting, unlock, enablement, and disablement are recorded. There is no tenant ID, email, password, code, session token, or device fingerprint in these events. [Audit trail](AUDIT_TRAIL.md)

## Database boundaries

| Database item | Responsibility |
| --- | --- |
| `db/auth-bootstrap.sql` | Adds a dedicated local authentication role at the existing verified loopback cluster and gives it the authentication schema search path. |
| `db/migrations/0002_authentication_foundation.sql` | Adds identity-linked users, credentials, sessions, verifications, invitations, rate buckets, global authentication audit events, integrity checks, and restricted grants. Existing migrations stay byte-for-byte unchanged. |
| `db/migrations/0003_authentication_audit_transitions.sql` | Separates table-specific audit trigger fields after the reset regression caught a credential update trying to read an email verification field. |
| `sumitech_auth` login | Uses the authentication schema with no tenant data reads, role escalation, schema creation, audit updates, or audit deletes. It may insert an ID in the existing identity reference table when accepting an invitation. |
| `sumitech_runtime` login | Continues to use forced tenant row policies and receives no authentication schema permissions. |
| Migration and backup roles | The existing development migrator owns the reviewed schema and provides the local operator path. The existing backup role can include authentication tables in a protected logical dump. Better Auth stores its server-side session tokens in the restricted session table. Treat backups as credential-sensitive. Production requires separate recovery custody and retention. |

## Local test process

Use the standard-user PowerShell session and the existing synthetic PostgreSQL cluster on `127.0.0.1:55432`. For a new cluster, follow the database guide through the original bootstrap. Run the authentication role bootstrap before applying the current migrations. Set its password interactively using `\password sumitech_auth` and enter an independently generated local value. The existing M03.3 workspace already has this role and an ignored configuration. [PostgreSQL setup](M03_DATABASE_FOUNDATION.md#windows-setup)

```powershell
& (Join-Path $pgBin 'psql.exe') -X @pgEndpoint -U sumitech_local_admin -d postgres -W -f db/auth-bootstrap.sql
& (Join-Path $pgBin 'psql.exe') -X @pgEndpoint -U sumitech_local_admin -d postgres -W
```

In the interactive database console use `\password sumitech_auth` and `\q`. Create the ignored `.env.m033.local` with `SUMITECH_DB_ENV=local-synthetic`, `SUMITECH_AUTH_MODE=local-synthetic`, `SUMITECH_AUTH_ORIGIN=http://localhost:3061`, a randomly generated 32-byte hexadecimal `SUMITECH_AUTH_SECRET`, and `SUMITECH_DB_AUTH_URL` using the `sumitech_auth` role and the verified local database. Use an editor for secrets and keep the migration or backup credentials in the separate `.env.m032.local`. [Credential-free environment template](../.env.example)

```powershell
npm.cmd ci
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run dev:auth
```

Use Ctrl+C to stop any other Next.js development process using the same checkout before running `dev:auth`. Use the existing Windows Webpack/WASM fallback environment when needed. The test preview is at `http://localhost:3061/auth/login`. In another PowerShell window, issue a fresh invitation for a new synthetic address.

```powershell
npm.cmd run auth:local -- invite reviewer@sumitech.test
npm.cmd run test:database
npm.cmd run test:auth
```

The operator command prints the path to an ignored JSON file in `.cache/m033-inbox`. Open the URL from that local file in the same browser, accept the invitation, request a verification code, then retrieve the matching code file from the same directory. Enter the code, sign in, and open the account page. To test recovery, select **Forgot password?**, request a code, and use **Enter reset code**. Tests use synthetic addresses generated per run. Diagnostic preview copies may set `SUMITECH_TEST_AUTH_INBOX` for their actual ignored inbox path.

The running review preview uses the isolated build in `.cache/m033-preview`. Invitation files still appear at the path printed by the operator. Verification and recovery codes from that preview appear in `.cache/m033-preview/.cache/m033-inbox`.

The local operator supports `revoke-invitation`, `disable`, `enable`, and `unlock` with a synthetic email argument. Keep invitation files and codes out of screenshots, logs, and version control. The local inbox uses ordinary restricted workspace storage, with no network delivery or HTTP viewer. At the end of local work, stop PostgreSQL using its documented data directory and fast shutdown. [Database lifecycle](M03_DATABASE_FOUNDATION.md#windows-setup)

## MFA, federation, and production gates

The pinned Better Auth TOTP and recovery code endpoints load on the existing Windows Node.js installation. A future local exercise can use an authenticator app with synthetic secrets. Enrollment, verified authentication state, recovery code hashing and one-use behavior, session reauthentication and revocation, protection of enrollment secrets, and recovery audit must be tested together before enabling MFA for accounts. Privileged Platform Administrator accounts require MFA before real customer onboarding. Passkeys, Microsoft and Google sign-in, and enterprise OIDC remain planned. Federation requires verified issuer and subject mapping, controlled account linking, and independent SumiTech membership policy. External providers and production email need owner approval. [Two-factor support](https://better-auth.com/docs/plugins/2fa) · [Passkeys](https://better-auth.com/docs/plugins/passkey) · [Enterprise SSO](https://better-auth.com/docs/plugins/sso)

The development preview uses locally stored synthetic authorization artifacts. Production requires separate secret custody, HTTPS and ingress configuration, approved email, abuse monitoring, privileged MFA, backup and recovery verification, and account and audit retention policies. Protect accounts and session metadata using least privilege and privacy-preserving device labels when expanding self-service. Tenant selection, company authorization, detailed roles, and the authenticated workspace remain assigned to later milestones.

## Verification completed December 16, 2026

| Acceptance area | Verified result |
| --- | --- |
| Database and migration | Applied both authentication migrations and repeated the migration and seed successfully. All nine database foundation regressions passed. The two M03.2 migration files match the approved commit. |
| Authentication and abuse controls | All 11 tests passed. Coverage includes valid login, neutral failures for known and unknown accounts, throttling and unlock, absolute and inactivity expiry, forged and revoked sessions, logout, disabled accounts, expired and replayed invitation and recovery credentials, concurrent single-use claims, CSRF, POST forms, and fixed redirects. |
| Tenant and audit boundary | The audit assertions verified global scope, actor and outcome, required event coverage, and rejection of audit deletion and updates. New identities received no memberships, and the authentication role was denied tenant table reads and migration-role escalation. |
| Database unavailability | Stopped the verified synthetic PostgreSQL cluster. The login request returned a generic HTTP 503 with no cookies, while the existing workspace returned HTTP 200. Restarted PostgreSQL and verified that authentication resumed returning the expected HTTP 401 for a synthetic invalid login. |
| Authentication browser review | Chromium passed 21 assertions with no recorded browser issues. Checks covered accessible labels, keyboard order, password visibility, error focus, 320, 390, 768 and desktop layouts, theme selection and persistence, replacement invitations in the same tab, account verification, sign-in, reload, logout, and anonymous account rejection. Manual screen-reader testing remains open. |
| M02 workspace and production isolation | All 72 existing regressions, all 24 registered production destinations, and all 88 production Chromium assertions passed. The production Showcase and local authentication pages, account, and API route returned HTTP 404. The synthetic workspace operated independently of PostgreSQL. |
| Build and hygiene | ESLint, strict TypeScript, the Webpack/WASM production build, Git whitespace, local documentation links, and credential-pattern scans passed. The npm audit covered the lockfile including development dependencies and reported zero known vulnerabilities. Existing locked dependency versions were preserved. |
| Owner acceptance | The local M03.3 implementation is ready for review. MFA enrollment, provider integrations, production TLS and email, production abuse controls, and company authorization require the appropriate later approvals and verification. |

Nine screenshots are in the ignored `.cache/m033-screenshots` directory. They cover desktop and mobile sign-in, a sign-in error, forgot and reset password, mobile verification, valid and invalid invitation states, and the authenticated account.

## Final owner review and sign-in preferences

The owner passed the manual authentication review and the final sign-in refinement checks. Approval covers invitation activation, email verification, sign-in, Sign Out, password recovery and reset, session revocation, account disablement, authentication audit, Remember Me, optional Remember Email, and browser-managed credentials. MFA, SSO, production email, TLS, and production abuse protection retain their verification gates.

- **Remember me** keeps an authenticated session across browser restarts within the seven-day absolute limit and the 30-minute inactivity limit. Signing out clears the session cookie and removes the current session from PostgreSQL, including when Remember me was selected.
- **Remember email** is off by default. When selected, a successful sign-in saves the email address alone in this browser profile. It is prefilled on subsequent sign-in pages after reload or sign-out. Unchecking the preference removes the saved address immediately. Browser storage settings can prevent persistence.
- **Password managers** can use the sign-in form's `username` and `current-password` autocomplete fields and the `new-password` field on reset or invitation acceptance. Browser-managed credential storage and autofill follow the user's browser settings. The application's preference stores only the opted-in email address. [HTML autocomplete](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete)

For the owner's check, select **Remember me**, sign in, close the browser, and reopen `http://localhost:3061/account` with the same profile within the inactivity period. Sign out and reload the sign-in page. Repeat with **Remember email** selected to check that the address is prefilled. Clear **Remember email** and reload to check removal. A browser password manager may independently prefill credentials according to its settings.

The refinement passed 15 Chromium checks in a fresh profile with browser credential saving disabled. Chromium closed and reopened twice. The remembered session survived the first restart within its limits, and the second restart after Sign Out returned to sign-in. The checks also confirmed address-only persistence, immediate removal on opt-out, blank passwords after reload, the expected autocomplete tokens, and a 320 px layout without horizontal overflow.

The final rerun passed all 15 authentication and email preference tests, all nine database tests, and all 72 existing application tests. ESLint, strict TypeScript, and the Webpack production build also passed. The new session regression verifies that Sign Out deletes the remembered session row and rejects a request carrying the former cookie.

## Repository inventory

The M03.2 closure at `8b6d40877b5651ec515fbe442aa5985fcf22785c` is the baseline for the 35-file M03.3 approval. The ignored workspace directories hold PostgreSQL data, inboxes, captures, log files, and generated validation builds.

| Git status | Paths |
| --- | --- |
| Modified configuration and shared entry | `.env.example`, `package.json`, `package-lock.json`, `tsconfig.json`, `src/app/page.tsx` |
| Modified database paths | `db/migrations/meta/_journal.json`, `src/server/db/connection.ts` |
| Modified documentation | `README.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, `docs/DEVELOPMENT_LOG.md`, `docs/M03_DATABASE_FOUNDATION.md`, `docs/M03_IMPLEMENTATION_PLAN.md`, `docs/ROADMAP.md`, `docs/SECURITY.md`, `docs/THREAT_MODEL.md` |
| New role and migrations | `db/auth-bootstrap.sql`, `db/migrations/0002_authentication_foundation.sql`, `db/migrations/0003_authentication_audit_transitions.sql` |
| New application routes | `src/app/account/page.tsx`, `src/app/api/access/[operation]/route.ts`, `src/app/auth/[screen]/page.tsx` |
| New UI and server modules | `src/features/auth/access-frame.tsx`, `src/features/auth/forms.tsx`, `src/features/auth/remembered-email.ts`, `src/features/auth/session-controls.tsx`, `src/server/auth/identity.ts`, `src/server/auth/local-mail.ts`, `src/server/auth/operations.ts`, `src/server/auth/runtime.ts` |
| New local tooling, tests, and report | `scripts/m033-operator.mjs`, `scripts/m033-preview.mjs`, `tests/authentication.test.mjs`, `tests/remembered-email.test.mjs`, `docs/M03_AUTHENTICATION_FOUNDATION.md` |
