# Development roadmap

The roadmap gives the intended sequence of work. Milestone scope will be refined with the owner as workflows and dependencies become clearer. The sequence carries no fixed deadlines.

| Milestone | Focus |
| --- | --- |
| M01 - Project Foundation | Establish project scope, documentation, decision records, security expectations, and development practices. Initialize Next.js at the repository root, add a temporary development landing page, and verify installation, linting, types, the build, and the local server. |
| M02 - Application Shell & UI Design | Define the design requirements, then build approved shared components, shell, dashboard, local command discovery, personalization, and the assistant demonstration interface using synthetic content. Install shadcn/ui at the approved component stage. |
| M03 - Authentication, Company Management & Platform Administration | Define company membership and permissions, approve the identity and tenancy design, and verify authenticated company access. Establish the minimum Platform Admin and centralized audit foundations. |
| M04 - Load & Order Management | Define and implement approved transport order workflows and validations. |
| M05 - Dispatch & Planning | Define and implement approved planning and dispatch workflows. |
| M06 - Fleet & Driver Management | Support approved workflows for vehicles, trailers, and drivers. |
| M07 - Customer & Partner Management | Support approved customer and partner records and workflows. |
| M08 - Accounting & Financial Management | Establish approved accounting, invoicing, and expense workflows. |
| M09 - Documents & Compliance | Establish approved document workflows, compliance tracking, and expiration notifications. |
| M10 - GPS & External Integrations | Evaluate documented providers and implement approved, authorized integrations. |
| M11 - AI & Workflow Automation | Validate use cases and implement approved automation with appropriate controls and review. |
| M12 - Mobile Application | Develop role-based functionality in a single mobile application for approved workflows. |
| M13 - QA, Security & Performance | Perform release-focused quality, security, accessibility, and performance verification. |
| M14 - Beta Launch & First Customers | Define beta acceptance, onboard initial customers when approved, and collect feedback. |

Security and quality assurance run across M01 to M14. Each milestone includes review and verification appropriate to its scope, including accessibility, privacy, and regression checks when applicable. M13 adds release-focused verification.

## M02 work breakdown

M01 and **M02 — Application Shell & UI Design** are complete. On December 12, 2026, the owner approved M02.8 after the functional and manual accessibility review and authorized M02 closure. In **M03 — Authentication, Company Management & Platform Administration**, M03.1 through M03.3 are owner-approved, and M03.4 is authorized. [M02 QA report](M02_QA_REPORT.md) · [M03 implementation plan](M03_IMPLEMENTATION_PLAN.md)

| Stage | Intended outcome | Status |
| --- | --- | --- |
| M02.1 — Design Philosophy & UX Requirements | Document the permanent UX requirements, proposed tokens and navigation, staged command and assistant capabilities, and owner decisions for component work. | Documentation complete |
| M02.1A — Platform Administration Requirements | Extend M02.1 documentation with the platform and customer boundaries, commercial and entitlement requirements, permission hierarchy, support safeguards, and candidate UX defaults before M02.2. | Documentation complete |
| M02.1B — Data Protection, Backup, Disaster Recovery & Audit Trail Requirements | Document environment isolation, backup and recovery objectives, safe deletion, critical audit events, and the readiness checks required before real customer data. | Documentation complete |
| M02.2 — Design System & UI Components | Implement shared components, theme and density settings, and a development-only showcase. | Complete |
| M02.3 — Application Shell & Navigation | Build the responsive shell and approved navigation, including the Manage Orders group with synthetic capability-aware visibility. | Complete |
| M02.4 — Global Command Center | Add accessible local page and action discovery with keyboard shortcuts, synonyms, categories, and recent pages. | Complete |
| M02.5 — Dashboard | Demonstrate a synthetic operational dashboard, ETA, alerts, resource availability, and conditional finance and activity. Document the owner-confirmed lifecycle, departure actions, and split billing requirements. | Complete and owner-approved |
| M02.6 — Productivity & Personalization | Add Favorites, available Quick Create previews, browser-local preferences, widget arrangement, and Dashboard column visibility. | Complete and owner-approved |
| M02.7 — AI Assistant Interface | Deliver a local conversational preview, scoped synthetic access, and future memory, learning, and governance requirements. | Complete and owner-approved |
| M02.8 — Final Quality Assurance | Verify shell accessibility and responsiveness, task paths, both themes and densities, reduced motion, command discovery, and clear demonstration labels. Record owner-reported manual accessibility results. | Complete and owner-approved |

Business record search and actions follow the relevant modules. M03 owns authenticated preferences and AI access foundations. M04 owns future order table Saved Views. M11 covers future AI integration, approved memory and proactive assistance, governance interfaces, and automation. Verify mandatory protections before exposing real customer data. [Personalization](PERSONALIZATION.md) · [Assistant delivery dependencies](AI_ASSISTANT.md#delivery-dependencies)

M02 may prepare a local navigation registry and a clearly labeled synthetic capability context for the customer application shell. Its design and implementation scope remains customer-facing. [Delivery boundaries](PLATFORM_ADMINISTRATION.md#delivery-boundaries)

## Order and dashboard delivery

| Stage | Responsibility |
| --- | --- |
| M02.2 | Document the additional order, assignment, and dashboard requirements. |
| M02.3 | Add the Manage Orders navigation structure and demonstrate capability-aware visibility with synthetic context. |
| M02.5 | Demonstrate lifecycle examples, order summaries and reporting periods, resource columns, and links to the order views using synthetic data. |
| M04 | Implement real order management and the lifecycle foundation. Define order data, shared views, and core transitions. Plan future bulk creation and imports. |
| M05 | Implement dispatch and operational resource assignment. Finalize dispatch-related transitions, assignment validation, and audit behavior. |
| M06 | Implement fleet, trailer, and driver management. |

See the [order and dashboard requirements](REQUIREMENTS.md#order-management-dispatch-and-dashboard) and [Manage Orders navigation](NAVIGATION.md#manage-orders).

## Operational delivery dependencies

| Milestone | Extended responsibilities and dependencies |
| --- | --- |
| M02.5 | Deliver the synthetic Dashboard and requirements documentation, including the clarified statuses, departure examples, independent alerts, resource snapshots, and conditional finance and activity. [Dashboard](DASHBOARD.md) |
| M04 | Establish orders and commercial shipments, parent-child leg and customer role references, multi-stop appointments, cargo and BOL associations, configurable order columns, lifecycle rules, manual ETA fields, and the Split Order foundation. Use the approved M03 authorization and audit foundations. [Order lifecycle](ORDER_LIFECYCLE.md) |
| M05 | Implement dispatch and assignment as separate actions, per-stop pickup and delivery actions, transit commencement, independent alerts, relay and handover, per-order speed, manual location-based ETA, and remaining Split Order workflows on M04 foundations. Evaluate routing with separate approval for integration. Depend on canonical equipment, facility, and document capabilities before enabling workflows that require them. [ETA and alerts](ETA_AND_ALERTS.md) · [Split Order](SPLIT_ORDER.md) |
| M06 | Define truck, trailer, and driver resource relationships, hook and unhook states, availability, and vehicle-specific defaults. Supply physical equipment state and availability to dispatch and relay. |
| M07 | Supply tenant-scoped customer lookup by name and number, in-context customer creation, and facilities and addresses to Split Order and other order workflows. |
| M08 | Finalize shipment-level revenue, leg costs, explicit validated allocation when billing different customers, invoice rules, detention, and financial and cargo reporting without duplicate totals. Audit authorized financial changes. |
| M09 | Supply BOL and transport document handling, Partial POD and handover documents, and Final POD. |
| M10 | Add GPS, telematics, automatic location updates, and advanced automated ETA. Manual ETA remains available independently. |
| M12 | Deliver driver app arrival, departure, location and handover confirmations, digital signatures, and POD uploads using approved operational and document workflows. |

Sequence dependent features against approved module contracts and boundaries. Use a single owning workflow for authorization, business rules, and persistence. Live status and order changes, split transactions, trailer operations, POD signatures, billing changes, GPS, routing APIs, and production audit writes belong to their approved later modules.

## Approved M03 direction

The owner approved **M03 — Authentication, Company Management & Platform Administration** as an expansion of the existing M03 milestone within the 14-milestone roadmap.

- Establish authentication, company and user management, company memberships, role-based authorization, and secure account lifecycle foundations.
- Deliver a minimum viable Platform Admin foundation with a feature registry, company entitlements, and gates for authorized platform operations.
- Prioritize the minimum foundation and initial manual commercial operations. Reserve advanced support impersonation, advanced pricing and subscription management, automated billing, usage metering, advanced internal administration, and commercial automation for later explicitly approved tasks.

Detailed implementation, permission matrices, entitlement precedence edge cases, commercial terms, retention policies, and production infrastructure choices remain subject to future review. [Platform administration requirements](PLATFORM_ADMINISTRATION.md)

The owner approved **M03.1 — Architecture, Threat Model & Technical Decision Planning**, **M03.2 — PostgreSQL & Database Foundation**, and **M03.3 — Authentication & Session Management**. M03.3 provides approved local invitation-based authentication, revocable sessions, and optional sign-in preferences. The owner authorized **M03.4 — Multi-Tenant Architecture & Company Membership**. Later M03 subtasks, external providers, hosted infrastructure, and spending require separate approval. [M03 readiness assessment](M03_READINESS.md) · [Sequence and acceptance gates](M03_IMPLEMENTATION_PLAN.md) · [Database verification](M03_DATABASE_FOUNDATION.md) · [Authentication foundation](M03_AUTHENTICATION_FOUNDATION.md)

## Data protection and audit delivery

| Milestone | Responsibility |
| --- | --- |
| M02 | M02.1B establishes documentation and architectural requirements. |
| M03 | Establish centralized audit events for authentication and administration, tenant isolation, and database permission architecture. Plan backup and recovery infrastructure. |
| M04–M12 | Add module-specific business activity history, reliable audit event integration, and safe deletion and restoration where appropriate. |
| M13 | Verify backups and exercise disaster recovery and tenant recovery. Test audit integrity and validate permissions and security. |

Before any real customer data is accepted, require operational production backups, successful recovery tests, operational critical audit logging, and verified production access controls. Validate these conditions before onboarding even when broader M13 exercises are still ahead. [Data protection](DATA_PROTECTION.md#privacy-and-readiness-before-customer-data) · [Audit trail](AUDIT_TRAIL.md)
