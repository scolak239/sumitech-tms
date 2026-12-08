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

The project owner closed M01 after GitHub synchronization. M02 is the current milestone. The owner approved all three M02.1 documentation stages. M02.2 is the next implementation task and awaits authorization to begin.

| Stage | Intended outcome | Status |
| --- | --- | --- |
| M02.1 — Design Philosophy & UX Requirements | Document the permanent UX requirements, proposed tokens and navigation, staged command and assistant capabilities, and owner decisions for component work. | Documentation complete |
| M02.1A — Platform Administration Requirements | Extend M02.1 documentation with the platform and customer boundaries, commercial and entitlement requirements, permission hierarchy, support safeguards, and candidate UX defaults before M02.2. | Documentation complete |
| M02.1B — Data Protection, Backup, Disaster Recovery & Audit Trail Requirements | Document environment isolation, backup and recovery objectives, safe deletion, critical audit events, and the readiness checks required before real customer data. | Documentation complete |
| M02.2 — Design System & UI Components | Build accessible shared components and feedback states using the approved starting direction, install shadcn/ui when authorized, and review exact visual refinements in rendered components. | Next implementation task |
| M02.3 — Application Shell & Navigation | Build responsive shell layout and approved navigation for available destinations. | Planned |
| M02.4 — Global Command Center | Add accessible local page and action discovery with keyboard shortcuts, synonyms, categories, and recent pages. | Planned |
| M02.5 — Dashboard | Build an operational dashboard layout with clearly identified synthetic content and available shell actions. | Planned |
| M02.6 — Productivity & Personalization | Add approved shell-level favorites, theme and density preferences, and available Quick Create actions. Establish shared patterns for later modules. | Planned |
| M02.7 — AI Assistant Interface | Design the integrated assistant interface and clearly labeled synthetic demonstration states. | Planned |
| M02.8 — Final Quality Assurance | Verify shell accessibility and responsiveness, task paths, both themes and densities, reduced motion, command discovery, and clear demonstration labels. | Planned |

Once M02.2 is authorized, review exact color, type, spacing, and sizing refinements with the owner in rendered examples. Business record search and actions follow the relevant modules. Future assistant integration requires separate approval. [UX principles](UX_PRINCIPLES.md) · [Design system](DESIGN_SYSTEM.md) · [Navigation](NAVIGATION.md)

M02 may prepare a local navigation registry and a clearly labeled synthetic capability context for the customer application shell. Its design and implementation scope remains customer-facing. [Delivery boundaries](PLATFORM_ADMINISTRATION.md#delivery-boundaries)

## Approved M03 direction

The owner approved **M03 — Authentication, Company Management & Platform Administration** as an expansion of the existing M03 milestone within the 14-milestone roadmap.

- Establish authentication, company and user management, company memberships, role-based authorization, and secure account lifecycle foundations.
- Deliver a minimum viable Platform Admin foundation with a feature registry, company entitlements, and gates for authorized platform operations.
- Prioritize the minimum foundation and initial manual commercial operations. Reserve advanced support impersonation, advanced pricing and subscription management, automated billing, usage metering, advanced internal administration, and commercial automation for later explicitly approved tasks.

Detailed implementation, permission matrices, entitlement precedence edge cases, commercial terms, retention policies, and production infrastructure choices remain subject to future review. [Platform administration requirements](PLATFORM_ADMINISTRATION.md)

## Data protection and audit delivery

| Milestone | Responsibility |
| --- | --- |
| M02 | M02.1B establishes documentation and architectural requirements. |
| M03 | Establish centralized audit events for authentication and administration, tenant isolation, and database permission architecture. Plan backup and recovery infrastructure. |
| M04–M12 | Add module-specific business activity history, reliable audit event integration, and safe deletion and restoration where appropriate. |
| M13 | Verify backups and exercise disaster recovery and tenant recovery. Test audit integrity and validate permissions and security. |

Before any real customer data is accepted, require operational production backups, successful recovery tests, operational critical audit logging, and verified production access controls. Validate these conditions before onboarding even when broader M13 exercises are still ahead. [Data protection](DATA_PROTECTION.md#privacy-and-readiness-before-customer-data) · [Audit trail](AUDIT_TRAIL.md)
