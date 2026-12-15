# M03 readiness assessment

## Assessment

The owner closed M02 after final QA. The workspace provides the frontend foundation for M03 and remains a synthetic preview. Its company selector, fixed identities, client-side capabilities, browser preferences, static placeholders, and fixtures are suitable for development and QA. The owner approved the M03.1 architecture direction and authorized bounded local M03.2 work. The readiness summary below is preserved as the M02 handoff. The implementation plan and decision record describe the current scope, pending choices and acceptance gates. [M02 QA report](M02_QA_REPORT.md) · [Approved M03 direction](ROADMAP.md#approved-m03-direction) · [M03 implementation plan](M03_IMPLEMENTATION_PLAN.md) · [Architecture proposal](M03_ARCHITECTURE_PROPOSAL.md) · [Threat model](THREAT_MODEL.md) · [Infrastructure and costs](INFRASTRUCTURE_AND_COSTS.md)

## Confirmed project requirements

- Retain the shared application and distinct customer and Platform Admin authorization boundaries. Verify identity, current company membership, role, requested operation and field access on the server. Keep least privilege, protected owner transitions, audit attribution, and revocation as acceptance requirements. [Platform administration](PLATFORM_ADMINISTRATION.md) · [Security](SECURITY.md)
- Treat PostgreSQL as the planned database. Protect tenant data with verified isolation, environment separation, least-privilege roles, and isolated recovery. Keep the real-customer-data gate across operational backups, validated restores, critical audit logging, and verified production access. Migration tooling, tenancy and hosting design, and the provisional RPO and RTO still require approval. [Architecture](ARCHITECTURE.md#proposed-backend-capabilities) · [Data protection](DATA_PROTECTION.md#privacy-and-readiness-before-customer-data)
- Preserve feature availability, commercial entitlements, company enablement, and user permissions as distinct inputs. Basic excludes AI. Company and individual AI access, configurable autonomy and purpose-bound oversight remain required. Live model, memory and automation delivery remains in its approved phases. [AI governance](AI_GOVERNANCE_AND_SECURITY.md)

## Reusable frontend and migration boundaries

| Existing surface | Reuse in M03 | Replace or validate |
| --- | --- | --- |
| Next.js App Router, workspace layout, navigation and presentation registry | Shared shell, names, routes, breadcrumbs, responsive navigation and recovery UI | Resolve the active company, enabled modules, and authorized capabilities through authenticated server context. Unknown and unauthorized routes must follow the approved policy on direct, server-rendered, and client requests. |
| Shared controls, theme/density, preferences forms and dialogs | Semantic tokens, form primitives, accessible controls and interaction patterns | Classify device-local appearance separately from preferences attached to an authenticated user and company. |
| Command Center, favorites, recent IDs and Quick Create | Stable destination IDs, presentation filtering and accessible search interface | Supply authorized destinations and summaries from trusted policy. Revalidate activation and operation independently. Review permitted history, cache and storage behavior before retaining any record-level references. |
| Dashboard projection and widget registry | Reporting and layout behavior, eligibility inputs, separation of widget and order views | Replace fixtures with scoped and field-filtered data in owning milestones. Derive dates and money from verified business rules, preserve current backlog versus outcomes, and authorize financials and operational audit activity independently. |
| Assistant interface and typed preview boundary | Conversational interaction, scope boundaries and registry navigation UX | Bind eligibility to authenticated tenant, user, entitlement, company settings and access policy. Live context, providers, retrieval, tool execution, persistent conversations and memory stay in their approved phases. |
| `browserPreference`, `getDemoWorkspace`, `isVisibleInDemo`, `useHydratedDemoWorkspace` | Stable presentation interfaces and fallback patterns | Retire synthetic policy as an access source for authenticated surfaces. Browser storage, URL fragments, and fixed demo users must carry no identity or permission authority. |

Keep the customer and SumiTech Platform Admin surfaces distinct in the shared codebase. The policy path must cover server rendering, reads, changes, file operations, search, exports, Assistant and mobile clients as those surfaces ship. An allowed route does not authorize an API request or every field shown on it. [Architecture](ARCHITECTURE.md) · [Platform access hierarchy](PLATFORM_ADMINISTRATION.md#confirmed-permission-hierarchy) · [Security](SECURITY.md)

## Open decisions for owner review

| Area | Decision required |
| --- | --- |
| PostgreSQL and migrations | Approve the database access approach, migration ownership, schema organization, tenant constraints and enforcement strategy. Decide whether database policies complement application policy, how privileged roles are constrained, and how migrations are tested, advanced and recovered. Separate local, staging and production instances and roles. |
| Identity and sessions | Approve credential or provider approach, identity mappings, MFA policy, session issuance, cookie policy, expiry and revocation, invitations, recovery, offboarding and emergency access. Select vendors or paid products only after separate authorization. |
| Company membership and access | Define membership lifecycle, simultaneous company memberships, active-company selection, role and permission inheritance, owner transfer and last-owner protections. Protect join, invitation reuse, revocation and ownership changes under concurrency. |
| Authorization and fields | Approve deny-by-default policy, resource and action permissions, field-level rules, cache/revalidation strategy and operator error states. Define the treatment of unavailable resources, neutral metadata and mismatched company context. |
| Platform and company administration | Define minimum platform and company roles, delegated company user administration, feature registry, manual commercial operations and internal approvals. Retain separately authorized temporary support access and audit. Advanced support impersonation stays deferred pending its own review. |
| Entitlements and operational controls | Agree the distinction and precedence among platform safety, commercial plan and add-ons, technical feature availability, company enablement, feature flags, dependencies and user permission. Validate role, plan and suspension effects without deleting customer data. Automated billing and advanced subscriptions remain deferred. |
| Account preferences | Agree which settings follow the authenticated user across browsers, which are company-scoped, what stays device-local, and how scope changes, concurrency and corrupted values are handled. Define any allowed migration from synthetic preferences. |
| AI policy and oversight | Establish Basic exclusion, eligible commercial entitlements, company enablement, individual access, and dedicated review permissions. Define privacy notices, retention decisions and permitted oversight scope before any retained conversation system. No provider or memory store is selected. |
| Audit foundation | Choose an integrity and durability boundary for authentication and administrative events, including actual actor, effective actor when relevant, company, purpose, correlation, time and outcome. Verify append-only treatment and reliable ownership of critical write/audit persistence before applying it to business mutations. |
| Backup, recovery and operations | Approve backup architecture, key custody, isolated encrypted copies, point-in-time recovery, restore test procedures, tenant-specific recovery review, access controls and environment separation. Treat the current RPO/RTO and retention values as provisional engineering targets. |

## Proposed implementation sequence

| Step | Prerequisite | Proposed acceptance criteria |
| --- | --- | --- |
| 1. Agree threat model and data contracts | M02 closeout and separate M03 authorization | Owner reviews the identity, tenant, policy, environment and audit decisions. Inventory privileged actors and protected data. Agree synthetic seed, supported environments, release and rollback criteria. |
| 2. Establish persistence, migrations and audit primitives | Step 1 and approved PostgreSQL and environment design | Reproduce the synthetic schema with ordered migrations in a segregated non-production instance. Reject cross-tenant references through scoped keys. Exercise forward recovery and least-privilege connections. Provide an append-only event boundary before wiring authentication and administration. |
| 3. Establish authentication and sessions | Step 2 and approved identity, session and recovery rules | Verify login, sign-out, expiry, rotation, revocation, account recovery and rejected unauthenticated direct and API requests. Audit authentication events with minimized metadata. |
| 4. Establish membership and trusted company context | Steps 2–3 and approved tenancy and permission model | Accept authorized company changes and reject forged, stale or revoked membership. Verify operation and field restrictions using two synthetic companies, multi-company membership, stale tabs, and concurrent revocation. Verify no cross-tenant disclosure through payloads, counts, metadata, errors or caches. |
| 5. Add minimum Company and Platform Administration | Step 4 and approved administrative roles | Company administrators can manage permitted membership within their company. Platform administrators can manage assigned company lifecycle and feature configuration. Verify last-owner protection, scoped authority, audited operations and separation between actor types. |
| 6. Resolve entitlements, configuration and preferences | Steps 4–5 and approved policy precedence | Verify plan and feature selection, suspension without deletion, company and user limits, Basic AI exclusion, legitimate account preferences and safe fallbacks after access loss. Preserve the shell and registry across the authority transition. |
| 7. Verify audit, recovery and readiness handoff | Steps 2–6 and approved recovery criteria | Verify event completeness under retries, concurrent changes and write failures. Exercise full and tenant-scoped recovery against synthetic data in isolation. Record measured recovery outcomes and publish authorization and audit contracts for downstream modules. Keep real customer data behind its separate readiness gate. |

## Proposed technologies and alternatives

| Area | Recommended approach to evaluate | Alternative and selection criteria |
| --- | --- | --- |
| Database access and migrations | Evaluate a typed query layer over parameterized PostgreSQL queries with reviewed, versioned migrations. Use independent runtime, migration, audit and recovery privileges. | Evaluate an ORM with SQL migration and policy support. Compare migration review, pooling, transaction boundaries, schema drift detection and recovery. |
| Tenant isolation | Evaluate a shared schema with required tenant identifiers and tenant-scoped constraints. Apply server-side policies to operations and fields and evaluate PostgreSQL row-level security as defense in depth. If adopted, test the actual runtime role for table ownership and other bypass privileges and clear transaction-scoped context before a pooled connection is reused. | Compare application-enforced scoping with database constraints, schema-per-tenant, and database-per-tenant against cross-tenant testability, migration overhead, isolated recovery and operating cost. [PostgreSQL row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) |
| Identity and sessions | Evaluate a standards-based identity integration with application-owned membership and revocable server sessions. Define secure cookies, sign-in and recovery controls, privileged MFA, expiry, rotation and revocation. | Compare a mature self-operated identity component and an external identity service. Review credential custody, account recovery, portability, privilege policy and cost. [OWASP session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) |
| Audit persistence | Prefer a single transactional boundary for critical state changes and their auditable events where practicable. Keep actor, effective actor where applicable, scope, action, result and correlation available for review. | Evaluate a transactional outbox when a separate durable destination is justified. Define idempotency, ordering, visibility, retention and behavior under partial failure. [Audit trail](AUDIT_TRAIL.md#critical-write-reliability) |
| Deployment and recovery | Start evaluation with local synthetic development, isolated staging, and separately authorized production. Require TLS, independent configuration and secrets, segregated storage and access, CI migration checks, health and audit monitoring, and an isolated restore target. | Compare managed PostgreSQL and self-operated PostgreSQL on data location, patching, access, backup retention and recovery workload. Compare base backup plus WAL archiving or equivalent PITR with supplemental logical exports. Cluster PITR needs an additional controlled workflow to recover one tenant. [PostgreSQL recovery](https://www.postgresql.org/docs/current/continuous-archiving.html) |

## Illustrative infrastructure budget

The approved initial infrastructure budget is EUR 0. Subject to M03 authorization, a local synthetic setup on existing equipment could begin without a new paid-service charge. Setup still requires time for migration rehearsal, TLS and credentials, monitoring, recovery drills and documentation. As a planning example, 12 setup hours at an internal rate of EUR 50 per hour represent EUR 600 of effort. This example excludes feature development.

| Example recurring line item | Illustrative monthly input |
| --- | ---: |
| Application runtime and traffic | EUR 20 |
| PostgreSQL compute and storage | EUR 25 |
| Isolated backups and retention | EUR 8 |
| Separate staging capacity | EUR 8 |
| Identity email delivery | EUR 3 |
| Logs and monitoring | EUR 8 |
| Example monthly total | EUR 72 |

The example excludes taxes, staff time, domain and DNS charges, paid identity licensing, additional egress, higher availability, growth, and temporary recovery capacity. Actual recurring and setup costs depend on workload, data residency, backup retention, traffic and service terms. Obtain owner approval for both the architecture and quoted costs before purchasing or provisioning anything.

## Risks and dependencies

- **Context drift.** Refresh permissions when membership or configuration changes. Derive context from an authenticated session and validate it at the request boundary. Invalidate sensitive caches and navigation cues after revocation.
- **Overbroad disclosure.** Plan to filter server payloads and rendered metadata before they reach a client. Include relation lookups, cross-company IDs, counts, errors, caches and audit access in the tests.
- **Privilege accumulation and custody.** Separate platform and customer roles, limit database service privileges and emergency access, review owner protections and validate support authority, expiry and recording.
- **Restore or audit failures.** Test critical write consistency before real business operations. Restore into an isolated environment, verify scope and integrity, and record administrative recovery actions. Operational backups, validated recovery, critical audit logging and verified production access control remain prerequisites for any real customer data. [Data protection gate](DATA_PROTECTION.md#privacy-and-readiness-before-customer-data) · [Audit trail](AUDIT_TRAIL.md#critical-write-reliability)
- **Dependencies.** M04 and M05 supply orders, lifecycle, stop/ETA, dispatch and split workflows. M06 supplies equipment, driver and trailer state, M07 customers and facilities, M08 financial allocation, M09 documents, M10 GPS, M11 production AI services and governance implementations, M12 driver capture and mobile, and M13 deeper security, accessibility, scale and recovery verification. Preserve authoritative business validation in the owning modules. [Delivery dependencies](ROADMAP.md#operational-delivery-dependencies)
