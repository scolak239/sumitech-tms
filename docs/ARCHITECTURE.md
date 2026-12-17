# Architecture

## Confirmed design constraints

The product must support multiple independent companies, strict tenant isolation, server-side authorization, and least privilege. It should use modular boundaries, strong typing, reusable accessible UI, and continuous testing. The initial infrastructure budget is EUR 0. Keep dependencies and operational complexity proportionate to the product stage.

## Confirmed frontend

| Technology | Intended use |
| --- | --- |
| Next.js App Router and React | Route and layout conventions for the web application |
| TypeScript in strict mode | Strong typing across components and application boundaries |
| Tailwind CSS | Shared styling conventions and responsive layout |
| ESLint | Lint checks using the Next.js Core Web Vitals and TypeScript rules |
| npm | Package management and reproducible installation through `package-lock.json` |
| shadcn/ui | Approved foundation for reusable UI components. Installation and accessibility checks for composed interfaces belong to M02. |

M01 initializes Next.js, verifies it locally, and provides a temporary development landing page. The application shell, dashboard, navigation, and UI design belong to M02.

The M01 development and build scripts use Webpack to support the Next.js SWC WebAssembly fallback on managed Windows environments. See the [local setup notes](../README.md#windows-compiler-fallback).

## Confirmed application structure

The application starts as a modular monolith so the solo development team can operate one application while keeping domain responsibilities explicit. Candidate modules follow product capabilities such as company administration, orders, dispatch, fleet, and partners. Each module should own its business rules and expose clear interfaces for other modules.

The `@/*` import alias resolves to `src/*`.

| Path | Intended contents |
| --- | --- |
| `src/app/` | App Router routes, layouts, and global styles |
| `src/components/` | Shared UI components |
| `src/features/` | Domain modules and feature-specific code |
| `src/lib/` | Shared application utilities |
| `src/types/` | Types shared across modules |
| `public/` | Static assets |
| `docs/` | Project documentation |

Empty directories can be created as the first files are added to them. Git tracks files, so they will appear on a fresh checkout when they contain files.

Keep presentation, application workflows, domain rules, and persistence responsibilities separate where they appear. An application workflow should authorize the caller and resolve tenant scope on the server before reading or writing tenant data. Database access should preserve that tenant scope and follow the authorization model.

## Confirmed customer and platform boundaries

Use the shared codebase for all tenants. Within the modular monolith, plan two distinct application areas. SumiTech TMS handles customer operations under the active company membership. SumiTech Platform Admin handles authorized internal operations under separate privileged policy. Each area needs server-side route, data, and action authorization. The internal search and commercial administration experience belong to the privileged area. [Platform architecture](PLATFORM_ADMINISTRATION.md#confirmed-product-boundary)

## Proposed M02 frontend design

- Put shared shell and presentation patterns in the approved frontend structure. Use semantic tokens for color, spacing, typography, and interaction states so theme and density preferences apply consistently across modules. Follow the approved starting direction when composing shadcn/ui components and review exact token values in rendered examples. [Design system](DESIGN_SYSTEM.md)
- Use a local registry of available pages and actions to supply navigation and command discovery in M02. Propose a common result format and provider boundary so later authorized module search can participate without coupling the shell to individual data models. [Navigation proposal](NAVIGATION.md)
- Keep browser-local presentation preferences and demonstration data in the M02 frontend. Decide the later account-level storage and tenant scoping before handling real personalized history or records.
- Keep the assistant panel focused on interface and demonstrations in M02. Future command discovery and assistant requests may refer to a shared set of approved actions. The owning module remains responsible for authorization and execution, including company scope checks and reauthorization after relevant confirmation. [Security requirements](SECURITY.md)

### Proposed capability integration

Prepare the M02 customer navigation registry to associate routes, actions, and widgets with feature and permission requirements. A labeled synthetic capability context can supply demonstration states. Use a server-side policy boundary in later authorized implementation to evaluate availability, entitlements, configuration, dependencies, and effective permissions in the active company. Authorized capability results can drive presentation, while protected requests are evaluated on the server across web, API, assistant, and mobile clients. [Proposed precedence](PLATFORM_ADMINISTRATION.md#proposed-evaluation-and-precedence)

Keep company membership scope explicit when users belong to several companies. The approved direction for controlled support access uses a dedicated session that preserves both the platform actor and effective customer context. The minimum administration foundation belongs to M03. Session design, route structure, and detailed permissions require implementation review. [Delivery boundaries](PLATFORM_ADMINISTRATION.md#delivery-boundaries)

## M02.3 customer workspace

`src/app/workspace/layout.tsx` provides one persistent customer shell for Dashboard and destinations under `/workspace`. Known destination pages render shared server-side placeholder content and static route metadata. Interactive shell controls read a synthetic, browser-local context in `src/features/workspace/`. A typed registry supplies path lookup and hierarchy to the route handler, sidebar, and breadcrumbs. Unknown workspace paths use the segment not-found page.

The synthetic context filters navigation and shows the preview unavailable state. All served workspace content is synthetic. Production company membership, tenant scoping, and permissions will require M03 server-side enforcement before protected records or actions are introduced. The temporary root landing page links into the workspace. `/dev/components` retains its development-only behavior. [Navigation](NAVIGATION.md#m023-shell-and-routes)

## M02.4 local command search

`src/features/workspace/command-search.ts` adapts the canonical destination registry to the command result model. It adds the existing display preferences action and filters commands through the same demo capability policy as the sidebar before ranking. `command-center.tsx` owns the dialog, keyboard and focus behavior, and activation-time capability checks. `command-history.ts` stores only bounded, validated destination IDs by synthetic user and workspace, with an in-memory fallback. Matching takes place locally in the browser. [Search behavior](NAVIGATION.md#m024-local-search)

Future order, driver, vehicle, trailer, customer, partner, invoice, and document providers should supply authorized result metadata to the shared presentation boundary. Authorized application actions and AI-assisted navigation can use those references. Server-side providers must scope searches, fields, counts, destinations, and actions to the active tenant and effective permissions. [Future provider boundary](NAVIGATION.md#future-provider-boundary)

## M02.5 operational dashboard

The existing Dashboard route renders a client projection of a typed synthetic dataset selected by demo company after hydration. The dashboard model derives backlog, event-period outcomes, appointments, ETA, alerts, resource summaries, activity, and posted finance amounts. The fixtures use the owner-defined statuses and independent alerts. Recent activity can present actual event time alongside recording time. The projection uses the same registry and synthetic capability rules as the workspace to select fields, summaries, and links. [Reporting and capability boundaries](DASHBOARD.md)

For live orders, preserve the original commercial shipment independently of operational leg routes and events. Plan an ordered sequence of parent and child legs and repeatable stop-specific arrival and departure history with separate actual and recording times. Model assignment, dispatch instructions, transit commencement, trailer connection and location, cargo handover, and document receipt as distinct events or state changes. Derive completion from the applicable cargo, document, stop, and shipment rules. M04 and M05 will settle detailed transition and storage design. [Order lifecycle](ORDER_LIFECYCLE.md)

Preserve the original transport customer, parent billing record, and shipment rate reference separately from the child Bill To Customer, approved leg allocations, and leg costs. Model pickup, delivery, and handover locations separately from commercial parties. A scoped and audited child override changes the child billing relationship. M08 defines validated allocations and invoices. Keep split creation, reference continuity, resource changes, and critical audit writes within a reliable transactional boundary with server-side authorization and tenant scoping. [Split Order](SPLIT_ORDER.md)

## M02.6 personalization

Preferences reuse a typed browser preference store with stable snapshots, schema validation, scoped local storage, and an in-memory fallback. Theme, density, sidebar mode, and recent history retain their existing storage conventions. The versioned personal layout is keyed by the synthetic user and company. The registry supplies destination and action metadata. A typed Dashboard presentation registry applies the existing access projection to widget and column choices after company resolution. The widget layout and table preferences are presentation inputs to the existing calculations. [Personalization](PERSONALIZATION.md)

An authenticated M03 entry may resolve account preferences against the active authorized company. M04 owns saved views on business data, including shared view access and field authorization. [Future Saved Views](PERSONALIZATION.md#future-saved-views-and-regional-preferences)

## M02.7 assistant preview

The workspace shell hosts an eligible-only assistant with a desktop non-modal panel and narrow-screen Radix modal. A typed local provider consumes one message and minimal synthetic scope. It returns plain text and an optional registry reference. In-memory conversations are limited and scoped by demo company and user. The submission handler revalidates and opens the destination during user activation. The receiving shell validates the route and synthetic workspace selector independently before applying it as tab-local context. [Assistant preview](AI_ASSISTANT.md)

Future orchestration must independently enforce identity, tenant scope, entitlements, user access, retrieval, memory validation, action validation and confirmation, execution, audit, and usage controls. A provider adapter supplies model responses within this boundary. M03 establishes authenticated company and entitlement foundations. M11 integrates approved provider, memory, evaluation, and governance services. [Memory and learning](AI_MEMORY_AND_LEARNING.md) · [Provider-independent security](AI_GOVERNANCE_AND_SECURITY.md#provider-independent-security)

## Confirmed resilience and audit architecture requirements

- Isolate development, staging, and production with distinct databases and credentials. Plan least-privilege application access and controlled migration and recovery access. Protect database backups, document and object storage, and required configuration through encrypted, isolated backup and recovery boundaries. [Data protection](DATA_PROTECTION.md)
- Provide full database recovery and an isolated, validated workflow for the controlled recovery of one tenant. Align database recovery points with recoverable object versions and configuration. Infrastructure and storage choices remain subject to approval.
- Design critical mutation and audit persistence as one reliable boundary. The module owns business outcomes and supplies relevant, minimized event context for the shared audit architecture. Consider same-transaction persistence or a durable transactional outbox during implementation review. [Audit event architecture](AUDIT_TRAIL.md#central-audit-event-architecture)
- Keep the three history surfaces scoped by resource, company, and platform permissions. Maintain separate recovery authorization and record privileged restore operations in the audit trail.

Operational backups, validated recovery procedures, critical audit logging, and verified production access controls are required before real customer data. [Pre-customer readiness](DATA_PROTECTION.md#privacy-and-readiness-before-customer-data)

## M03.3 authentication boundary

The local identity module uses Better Auth for credentials, cookies, database sessions, and verification and recovery codes. The application owns the identity reference, invitation acceptance, local rate limits, account status check, and global audit. A dedicated PostgreSQL login can access the authentication schema and insert identity references during onboarding. Tenant database access remains behind the separate runtime role and row policies. [Architecture and access model](M03_AUTHENTICATION_FOUNDATION.md)

The authenticated account page displays the signed-in identity and its sessions and links to the M03.4 company directory. The synthetic M02 workspace and authenticated routes have separate data paths. [M03 implementation plan](M03_IMPLEMENTATION_PLAN.md)

## M03.4 company authorization boundary

The platform-owned identity UUID joins the Better Auth user to its independent company memberships. The server verifies the database-backed session and uses explicitly scoped company URLs. A restricted PostgreSQL transaction rechecks and locks the relevant account, session, company, and membership rows before setting the tenant context. The app runtime role projects company identity through forced row-level security. A narrowly granted non-login role owns the reviewed lookup and audit functions. [Tenant foundation](M03_TENANT_MEMBERSHIP_FOUNDATION.md)

## Proposed backend capabilities

| Capability | Proposed direction |
| --- | --- |
| Persistence | PostgreSQL is the approved relational database. Synthetic database-level tenant isolation is verified. Production deployment requires separate review. |
| Server API | A validated, authenticated server-side boundary for clients and approved integrations |
| Identity and access | Secure authentication, company membership, and role-based permissions with server-side enforcement |
| Audit logging | Record security and business events needed for accountability, with controlled access and retention |
| Background processing | Add processing for approved workloads that need asynchronous execution |
| Integration adapters | Isolate approved provider-specific APIs, credentials, and data transformations behind module interfaces |

Database implementation, authentication providers, hosting, and other backend infrastructure require explicit owner approval. See the [decision record](DECISIONS.md) and [security requirements](SECURITY.md).

## Assumptions and open decisions

- One application deployment is expected to be manageable during early development. Revisit the deployment model when usage, reliability, or operational requirements warrant it.
- The owner approved the local M03.3 identity and session foundation. Production authentication, authorization, and audit storage policy require later verification.
- Hosting, data residency, backup objectives, background processing, and integration providers remain open pending workload, privacy, and budget requirements.
