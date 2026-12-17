# Technical and project decisions

Use this record for decisions that affect scope, architecture, security, or operating costs. Each entry should include its date, status, rationale, and effect on later work. Mark a proposal confirmed after owner approval. When revising a decision, retain the previous entry and record what superseded it.

## Confirmed on December 7, 2026

| ID | Decision | Rationale and effect |
| --- | --- | --- |
| D001 | Limit the initial M01 task to documentation. | Establish the product and development foundation before implementing functionality or configuring infrastructure. |
| D002 | Start with EUR 0 for infrastructure and require approval for paid services. | Keep initial development within the bootstrapped budget. |
| D003 | Treat tenant isolation, server-side role-based authorization, and privacy by design as product requirements. | The product will serve independent transportation companies and must protect each company's data. |
| D004 | Use synthetic development data and build the product independently. | Protect sensitive and third-party information while enabling repeatable development and verification. |
| D005 | Use Next.js with App Router, React, strict TypeScript, Tailwind CSS, ESLint, and npm. Put application source under `src/` and map `@/*` to `src/*`. | Establish a typed, responsive web foundation in M01. shadcn/ui is the approved UI component foundation, with installation scheduled for M02. |
| D006 | Begin with a modular monolith. | Keep deployment and operations manageable for a solo team while preserving module boundaries. Confirm the initial domain boundaries before building domain functionality. |
| D010 | Adopt **Keep it simple. Make it powerful.** as the permanent product UX philosophy. | Prioritize long-duration readability, short paths to frequent work, consistency, accessibility, and performance for transportation professionals. |
| D011 | Target WCAG 2.2 AA, localization-ready components, and English as the initial interface language. Support light, dark, and system preferences and both comfortable and compact density. | Establish usability requirements while leaving exact tokens, defaults, and formatting choices open. |
| D012 | Define the Global Command Center as core functionality, with local page and action discovery in M02. | Make available functionality discoverable from every application page. Add record search later through authorized, tenant-isolated modules. |
| D013 | Include the SumiTech AI Assistant interface and labeled demo states in M02. Require tenant isolation, server-side authorization, and confirmation for sensitive, destructive, financial, and externally visible actions in future implementations. | Establish the assistant's role and guardrails before enabling real data or action execution. |
| D018 | Keep one shared codebase and deployment model across customer companies, with distinct SumiTech TMS and SumiTech Platform Admin areas. | Configure tenant features and commercial terms in the shared product. Limit the internal area to specifically authorized staff. |
| D019 | Separate company entitlements, technical availability, company settings, and operation permissions. Enforce access server-side and protect delegated authority and company ownership. | Adapt customer navigation and functionality to effective access across surfaces. Scope platform management separately, support multiple memberships, and retain data on feature deactivation. |
| D020 | Require controlled, audited account lifecycle and support access. | Support requires its own permission, MFA, customer authorization, a time-limited session, read-only by default, and preserved administrator identity. Review security and privacy before implementation. |
| D021 | Manage commercial terms through configuration with pricing history, effective dates, and existing customer price protection. Start with manual administration and invoicing. | Keep activation charges distinct from custom development and implementation fees. Advanced commercial automation requires separate approval. |
| D023 | Expand M03 to **Authentication, Company Management & Platform Administration** with a minimum viable internal foundation. | Confirm identity and tenant design, company memberships, lifecycle scope, the feature registry, and entitlements during implementation review. [Approved M03 direction](ROADMAP.md#approved-m03-direction) |
| D024 | Use the approved M02.2 starting direction for visual style, desktop personas, responsive behavior, navigation naming, locale-ready formatting, and browser-local presentation preferences. | Start desktop-first with Company Owner, Operations Manager, and Dispatcher workflows and the Business Partners group. Review exact visual refinements in rendered components. [Approved UX direction](UX_PRINCIPLES.md#approved-m022-ux-direction) |
| D026 | Make protected backups, recoverability, production access controls, and basic audit capabilities mandatory platform safeguards across subscriptions. | Verify operational backups, successful recovery tests, critical audit logging, and production access controls before accepting real customer data. [Data protection](DATA_PROTECTION.md) |
| D027 | Isolate environments and require controlled production changes and module-specific safe deletion and recovery. | Protect customer records from routine development and destructive operations. Restrict restore and deletion to approved workflows. [Safe deletion and recovery](DATA_PROTECTION.md#safe-deletion-and-recovery) |
| D028 | Establish centralized, append-only business and administrative audit events with reliable critical write attribution. | Require atomic or equivalently reliable audit persistence for critical successful mutations, with scoped record history and company and platform audit logs. [Audit trail](AUDIT_TRAIL.md) |

The owner accepted the M02.1A architectural direction in D018–D021 and approved the expanded M03 direction in D023. Detailed permission matrices, entitlement precedence edge cases, commercial terms, retention policies, and production infrastructure decisions remain subject to future implementation review.

The owner gave final approval to M02.1, M02.1A, and M02.1B as documentation stages. The approval includes dynamic permission-aware navigation, production isolation and least privilege, automated backups and disaster recovery, safe deletion and restoration, the three audit visibility levels, and the readiness checks before real customer data. D024 records the starting direction for M02.2. [M02 work breakdown](ROADMAP.md#m02-work-breakdown)

## Confirmed on December 8, 2026

| ID | Decision | Rationale and effect |
| --- | --- | --- |
| D032 | Use the rendered desktop light and dark M02.2 design as the foundation. Preserve the palette, typography, table density, status indicators, button styles, and minimal appearance. | Centralized CSS tokens and source-owned shadcn-style primitives use targeted Radix packages, native form controls, Lucide icons, and Sonner. Theme and density remain browser-local, and the showcase is development-only. [Design system implementation](DESIGN_SYSTEM.md#m022-implementation) |
| D033 | Use a Manage Orders group with views over shared order data. Model resource assignment and dispatch as distinct actions. Include resource fields and links to filtered order views on the dashboard. | M02.2 records the requirements. M02.3 and M02.5 cover synthetic navigation and dashboard demonstrations. Lifecycle transitions stay proposed until M04 and M05. Evaluate sidebar counters against access and query costs during implementation. [Order requirements](REQUIREMENTS.md#order-management-dispatch-and-dashboard) |
| D034 | Use a shared customer workspace layout at `/workspace` with a typed navigation registry and synthetic company capabilities in M02.3. | Reuse the route hierarchy for the sidebar, breadcrumbs, and placeholders, with metadata for later command discovery and favorites. M03 retains responsibility for production authorization and tenant isolation. [Workspace architecture](ARCHITECTURE.md#m023-customer-workspace) |
| D035 | Derive the M02.4 palette from the shared registry and reuse the existing display preferences action, capability checks, and Radix dialog. | Rank eligible results locally and keep recent destination IDs scoped to the synthetic user and workspace. Future record and action providers require server-side authorization. [Command search architecture](ARCHITECTURE.md#m024-local-command-search) |
| D036 | Keep current backlog and resource snapshots distinct from period-based dashboard activity and financial outcomes. Support independent operational alerts, manual ETA without GPS, and connected relay legs under the original commercial shipment. | M02.5 demonstrates these requirements with synthetic dashboard data. Multi-stop transitions, routing, split persistence, handover, document capture, and financial allocation follow their respective modules. [Dashboard](DASHBOARD.md) · [Operational delivery dependencies](ROADMAP.md#operational-delivery-dependencies) |
| D037 | Adopt the owner-defined operational statuses and retain Completed and Cancelled as management outcomes. Separate assignment, dispatch, per-stop arrivals and departures, transit commencement, and shipment completion. Allow recording an actual delivery departure with missing POD and raise an alert. | Supersedes the former lifecycle proposal associated with D033. M02.5 uses synthetic examples. M04 and M05 finalize transition rules and exceptions for the confirmed lifecycle. [Order lifecycle](ORDER_LIFECYCLE.md) |
| D038 | Inherit the original shipment's commercial and cargo references on a split. Permit an authorized, audited child Bill To Customer override while preserving the original transport customer, parent billing record, and agreed shipment rate. | Treat the inherited rate as a reference and require explicit validated allocation for separate leg billing. M08 finalizes allocation and invoice rules. This clarifies D036's original shipment boundary. [Split Order](SPLIT_ORDER.md#billing-information) |
| D039 | Extend the existing workspace preferences with registry-based Favorites, eligible Quick Create shortcuts, typed Dashboard customization, and workspace entry defaults. | Use versioned browser-local settings scoped to the synthetic user and workspace. Keep existing appearance and history keys. Restrict all personalized surfaces through the existing capability evaluation. Use the general entry link for landing preferences. [Personalization](PERSONALIZATION.md) |

## Confirmed on December 9, 2026

| ID | Decision | Rationale and effect |
| --- | --- | --- |
| D040 | Use a free-form SumiTech AI Assistant preview with in-memory scoped conversations and a registry-backed navigation boundary. | Supersedes the suggested-prompt interface proposed in D017. M02.7 uses deterministic local responses. Future live actions, provider access, and persistence require authorized service boundaries. [AI Assistant](AI_ASSISTANT.md) |
| D041 | Treat memory, learning, and controlled adaptation as core AI requirements. Exclude AI from Basic and require independent authorization, scoped oversight, and security safeguards for every AI-enabled subscription. | Plan provider-independent memory and governance. Confirm detailed production policy, retention, entitlement, and autonomy implementation during M03 and M11. [Memory and learning](AI_MEMORY_AND_LEARNING.md) · [Governance](AI_GOVERNANCE_AND_SECURITY.md) |
| D042 | Preserve the owner-approved M02.7 visual design, submit with Enter or Send, and open uniquely resolved eligible pages directly in a new tab. | Revalidate access on submission and arrival, preserve the original conversation, and offer a link when blocked. Future clear, authorized, low-risk requests should avoid redundant steps while honoring applicable confirmation and governance. [AI Assistant](AI_ASSISTANT.md#navigation-and-provider-boundary) |

The owner gave final approval to M02.7, authorized repository synchronization, and subsequently authorized M02.8 quality assurance. [M02.7 verification](DEVELOPMENT_LOG.md#december-9-2026--m027-final-owner-approval)

## Confirmed on December 12, 2026

The owner approved M02.8 and authorized repository synchronization and closure of M02. The approval covers the verified synthetic application foundation and the owner-reported functional and manual accessibility results. M03 is the next milestone. Its implementation sequence, architecture, infrastructure and spending decisions require separate approval. The existing real-customer-data readiness gate continues to apply. [M02 QA](M02_QA_REPORT.md) · [M03 readiness](M03_READINESS.md) · [Data protection gate](DATA_PROTECTION.md#privacy-and-readiness-before-customer-data)

## Confirmed on December 15, 2026

The owner authorized M03.1 architecture and threat-model planning. [Planning record](DEVELOPMENT_LOG.md#december-15-2026--m031-architecture-planning)

### M03.1 owner approval and M03.2 authorization

- Continue with Next.js App Router as a modular monolith and PostgreSQL as the primary relational database. Use shared tenant-scoped tables and tenant-aware keys and foreign keys. Apply PostgreSQL row-level security in addition to mandatory server-side authorization.
- Separate database migration, restricted application runtime and backup/recovery responsibilities. Evaluate Drizzle ORM and node-postgres first. Final tooling acceptance requires compatibility and security evidence.
- The owner authorized bounded M03.2 local feasibility and implementation with synthetic data and the EUR 0 initial infrastructure budget. Inspect host compatibility first. Stop for owner review if the setup requires Windows elevation, security-policy changes, WSL2, Docker, external provisioning or additional system configuration.
- Preserve the confirmed M02 and M03 requirements and the real-customer-data gate. Authentication, hosting, commercial infrastructure, paid services and later tasks require separate approval. [Decision matrix](M03_ARCHITECTURE_PROPOSAL.md#decision-matrix) · [Owner decision checklist](M03_IMPLEMENTATION_PLAN.md#owner-decision-checklist)

### M03.2 approved database tooling

- The owner approved PostgreSQL as the primary relational database, Drizzle as the migration runner and verified development tool, and typed node-postgres for parameterized server-side database operations with validated boundaries. The verified versions are PostgreSQL 18.7, Drizzle ORM 0.45.4, and node-postgres 8.23.1.
- The Drizzle TypeScript schema probe hit 70 upstream declaration diagnostics with the existing compiler checks. Keep Drizzle in the JavaScript migration and seed CLI and preserve strict TypeScript, declaration checking, and unmodified third-party packages. Production deployment remains a separate decision. [Database foundation and evidence](M03_DATABASE_FOUNDATION.md)

### M03.3 approved authentication tooling

- The local foundation selects Better Auth 1.7.30 for maintained credential hashing, database sessions, and email verification and reset codes on PostgreSQL. App-owned identity, invitation, tenant authorization, and audit remain separate from library configuration. The App Router exposes the selected account operations through a narrow server boundary. [Evaluation and design](M03_AUTHENTICATION_FOUNDATION.md)
- Keep the required SQLite ambient module from the official Bun type package as a type-check input. Strict mode and declaration checks remain enabled. The authentication process uses Node.js and the existing Windows toolchain.
- Use a synthetic local inbox, 24-hour invitations, ten-minute codes, per-account throttling, thirty-minute idle expiry, and one-day or seven-day absolute session expiry according to Remember me. Provider activation, production delivery, and the privileged MFA rollout require their own gates. [Session and release boundaries](M03_AUTHENTICATION_FOUNDATION.md#implemented-behavior)
- The owner approved the local Better Auth foundation, browser restart and sign-out behavior, optional email storage, and browser password-manager compatibility. The owner authorized the M03.3 synchronization and local M03.4 company membership work. [Final authentication review](M03_AUTHENTICATION_FOUNDATION.md#final-owner-review-and-sign-in-preferences)

### M03.4 company context for owner review

- Use the existing global UUID and app-owned company memberships, with an explicit company selector in each destination URL. Keep company membership separate from credentials and global account status.
- Use a narrowly granted non-login function owner for the minimal company directory and operation check. The runtime verifies membership inside its transaction and receives only the necessary company fields. Keep forced RLS and retain historical membership rows after removal.
- Use a deferred last-owner check with serialized eligibility writes. Preserve separate audit attribution for local provisioning, successful authenticated selection, and neutral denial. Detailed grants and ownership workflows remain assigned to later milestones. [Company context and ownership](M03_TENANT_MEMBERSHIP_FOUNDATION.md)

## Accepted provisional engineering targets on December 7, 2026

| ID | Target | Validation required |
| --- | --- | --- |
| D029 | Target an RPO of at most 5 minutes and an RTO of at most 2 hours for critical functionality. Retain daily backups for 30 days, weekly backups for 12 weeks, and monthly backups for up to 12 months. Test restoration at least monthly. | Validate infrastructure, cost, feasibility, measurement scope, security, and privacy before final approval. [Provisional production objectives](DATA_PROTECTION.md#provisional-production-objectives) |
| D030 | Use a provisional 90-day recovery window for eligible soft-deleted business records. | Approve module-specific eligibility, retention, correction, and deletion policies before implementation. [Safe deletion and recovery](DATA_PROTECTION.md#safe-deletion-and-recovery) |

These are engineering targets. Any contractual commitment requires separate approval.

## Proposed on December 7, 2026

| ID | Proposal | Rationale and open approval points |
| --- | --- | --- |
| D007 | Use PostgreSQL as the planned database and define a secure server-side API. | Provide a relational store and controlled application access. Database implementation, the tenancy model, database enforcement, API boundaries, hosting, and backend infrastructure require separate approval. |
| D008 | Establish secure authentication, company membership, role-based permissions, and audit logging as backend capabilities. | Support controlled and accountable company access. Authentication providers and the identity, session, role, and audit designs require separate approval. |
| D009 | Introduce background processing when required and use adapters for approved external providers. | Support justified asynchronous workloads and keep provider details outside transport workflows. Approve individual workloads and providers after evaluating access, cost, and data handling. |
| D014 | Use the candidate color values, typography scale, and shared tokens as the basis for rendered review. | Refine exact colors, spacing, sizing, motion, and theme defaults within the approved D024 direction. [Design system](DESIGN_SYSTEM.md) |
| D015 | Use a collapsible module sidebar with favorites, a narrow-screen drawer, and a visible Global Command Center trigger. | M02.3 establishes the approved hierarchy and leaves favorites for M02.6. Validate default entry points against frequent work. [Sidebar hierarchy](NAVIGATION.md#approved-sidebar-hierarchy) |
| D016 | Use a local page and action registry with an extensible search provider boundary. | Validate result grouping, ranking, and available actions. D024 covers browser-local presentation preferences. [Global Command Center](NAVIGATION.md#global-command-center) |
| D017 | Use a shell panel with example requests and clearly marked responses for the assistant demonstration. | Superseded by D040 after the owner confirmed free-form conversation. [Assistant interaction](NAVIGATION.md#m027-assistant-interaction) |
| D022 | Apply the proposed evaluation order for availability, entitlements, settings, dependencies, and permissions. | Review override authority, trial expiry, dependency handling, and safe deactivation before implementing policy. [Proposed precedence](PLATFORM_ADMINISTRATION.md#proposed-evaluation-and-precedence) |
| D025 | Use scoped internal roles and effective-dated commercial configuration. | Review permission profiles, separation of duties, field visibility, pricing history, and support workflow approvals. [Platform administration requirements](PLATFORM_ADMINISTRATION.md) |
| D031 | Evaluate isolated tenant recovery and transactional audit persistence options. | Validate tenant isolation, shared dependencies, audit continuity, and production infrastructure before choosing an implementation. [Recovery workflows](DATA_PROTECTION.md#authorized-recovery-workflows) · [Critical write reliability](AUDIT_TRAIL.md#critical-write-reliability) |

See the [architecture](ARCHITECTURE.md), [requirements](REQUIREMENTS.md), and [security requirements](SECURITY.md) for the design constraints and open questions.
