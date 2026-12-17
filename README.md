# SumiTech TMS

SumiTech TMS is an independent, bootstrapped commercial SaaS product for transportation and logistics companies. It aims to centralize operational, administrative, financial, and transportation workflows for multiple independent companies and reduce repetitive work through automation.

| Project detail | Value |
| --- | --- |
| Company | SumiTech, Slovenia |
| Project owner | Sanel Colak, founder |
| Development start | December 7, 2026 |
| Repository | `scolak239/sumitech-tms` (private, per project setup) |
| Development language | English |
| Development team | Solo founder supported by AI development tools |
| Initial infrastructure budget | EUR 0 |
| Milestone status | M02 and M03.1 through M03.4 complete and owner-approved. M03.5 authorization foundation is authorized. |

## Current scope

M01 delivered the project documentation and a locally runnable Next.js foundation. The home page identifies the development environment. The project owner closed M01 after repository synchronization.

M02.1 defines the product's permanent UX principles, accessibility requirements, and approved starting visual and navigation direction. The roadmap lays out the later application shell, Global Command Center, dashboard, personalization, and AI Assistant interface work. [M02 work breakdown](docs/ROADMAP.md#m02-work-breakdown)

M02.1A extends those documents with the internal SumiTech Platform Admin requirements, including company feature access, commercial management, and controlled customer support. The two application areas share one codebase. M02 keeps its customer-facing shell and synthetic demonstrations, while a minimum Platform Admin foundation is part of the approved M03 direction. [Platform administration requirements](docs/PLATFORM_ADMINISTRATION.md)

M02.1B documents protected environments, backup and recovery, safe record deletion, and business and administrative audit requirements. Operational backups, tested recovery, critical audit logging, and verified production access controls are required before accepting real customer data. [Data protection](docs/DATA_PROTECTION.md) · [Audit trail](docs/AUDIT_TRAIL.md)

The owner approved M02.1, M02.1A, and M02.1B as completed documentation stages. **M02.2 — Design System & UI Components** delivered shared UI primitives, persistent theme and density preferences, and the development Component Showcase. The owner accepted the rendered desktop light and dark direction as the design foundation. [Design system](docs/DESIGN_SYSTEM.md)

**M02.3 — Application Shell & Navigation** delivered the responsive shell, shared route registry, and synthetic company contexts. **M02.4 — Global Command Center** delivered capability-aware search, recent destinations, and typo tolerance. **M02.5 — Dashboard**, **M02.6 — Productivity & Personalization**, and **M02.7 — AI Assistant Interface** are owner-approved. M02.7 delivers the local conversational preview, keyboard submission, eligible new-tab navigation, and future memory, learning, and governance requirements. The owner approved **M02.8 — Final Quality Assurance** and closed **M02 — Application Shell & UI Design** after the functional and manual accessibility review. The owner approved **M03.1** architecture, **M03.2** PostgreSQL, Drizzle migrations and typed node-postgres access, and **M03.3** local authentication and sessions. **M03.4** company membership and trusted tenant context are authorized. Production hosting and spending remain separate owner decisions. [Dashboard](docs/DASHBOARD.md) · [Personalization](docs/PERSONALIZATION.md) · [AI Assistant](docs/AI_ASSISTANT.md) · [M02 QA](docs/M02_QA_REPORT.md) · [M03 implementation plan](docs/M03_IMPLEMENTATION_PLAN.md)

The order lifecycle, manual ETA, and relay and split workflows are documented for their respective modules. [Order lifecycle](docs/ORDER_LIFECYCLE.md) · [ETA and alerts](docs/ETA_AND_ALERTS.md) · [Split Order](docs/SPLIT_ORDER.md)

## Local development

The verified Windows setup uses Node.js 24 and npm 11. Use `npm.cmd` and `npx.cmd` in PowerShell because the existing execution policy blocks `npm.ps1`. Run these commands from the repository root.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the workspace dashboard and compare Today, This Week, and This Month. Switch among the demo companies to compare their orders and available widgets. The landing page also links to the Component Showcase in development. The showcase uses synthetic transport records and returns 404 in production. Use the local URL printed by Next.js if the port differs. [Workspace dashboard](http://localhost:3000/workspace) · [Component Showcase](http://localhost:3000/dev/components)

Select **Search workspace**, or press `Ctrl+K` on Windows and Linux or `Cmd+K` on macOS. Try `new load`, `waiting orders`, or `theme`. Switch from Demo Transport to Demo Logistics and search `accounting` to see capability filtering. [Search behavior](docs/NAVIGATION.md#m024-local-search)

Select the star beside a breadcrumb to pin a page. Use **Create** for the Create Order preview, **Customize Dashboard** for widgets, **Columns** in Transport Orders, and **Preferences** in the profile menu to manage workspace defaults. [Personalization](docs/PERSONALIZATION.md)

In Demo Transport, select the **SumiTech AI Assistant** icon for the local conversational preview. Use **New Chat** and the history control to review session behavior. Other demo contexts show company disablement, user access restrictions, and Basic entitlement. [Assistant preview](docs/AI_ASSISTANT.md#m027-preview)

Use Ctrl+C to stop the server. The foundation, workspace preview, and showcase run without environment variables. When a later feature needs local configuration, use the comments in `.env.example` and keep real values in the ignored `.env.local` file.

Run the local checks below. The type check generates Next.js route types before invoking TypeScript. The command search suite checks ranking, typo tolerance, and capability restrictions.

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test:command-search
npm.cmd run test:dashboard
npm.cmd run test:personalization
npm.cmd run test:assistant
npm.cmd run build
```

To preview the production build locally, stop the development server and run `npm.cmd run start`. See the [development log](docs/DEVELOPMENT_LOG.md) for verified versions and setup observations.

The local PostgreSQL environment runs separately from the web preview. Use the database foundation guide for Windows setup, the migration and seed commands, the database regression suite, and backup and recovery. [Local PostgreSQL guide](docs/M03_DATABASE_FOUNDATION.md)

The local authentication preview uses an invitation and synthetic inbox. Run it on port 3061 under the documented local settings. [Authentication setup](docs/M03_AUTHENTICATION_FOUNDATION.md#local-test-process)

The authenticated account includes a synthetic company directory and company selection. Use the tenant foundation guide to provision review accounts and exercise single-company, multiple-company, and denied access. [Company review setup](docs/M03_TENANT_MEMBERSHIP_FOUNDATION.md#company-selection-and-local-review)

### Windows compiler fallback

The development and build scripts use Webpack so Next.js can run with its WebAssembly SWC fallback on Windows hosts that block the native SWC binary. On an affected host, set the following in PowerShell after installing dependencies and before the first Next.js command. Next.js uses the configured npm registry to fetch its matching fallback and caches it in the ignored workspace directory.

```powershell
$env:npm_config_registry = (npm.cmd config get registry)
$env:NEXT_SWC_PATH = Join-Path (Get-Location).Path '.cache\next-swc'
```

## Documentation

| Document | Purpose |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Permanent instructions for AI coding agents |
| [Product vision](docs/PRODUCT_VISION.md) | Product goals, intended users, and long-term capabilities |
| [Requirements](docs/REQUIREMENTS.md) | Confirmed scope, proposed pilot scope, and open product questions |
| [Architecture](docs/ARCHITECTURE.md) | Confirmed frontend stack, module boundaries, and proposed backend |
| [Roadmap](docs/ROADMAP.md) | Milestones M01 through M14 and the M02 work breakdown |
| [UX principles](docs/UX_PRINCIPLES.md) | Permanent design philosophy, accessibility, and proposed productivity scope |
| [Design system](docs/DESIGN_SYSTEM.md) | Proposed light and dark tokens, density, and interaction patterns |
| [Navigation](docs/NAVIGATION.md) | Approved sidebar, Global Command Center, and assistant entry |
| [AI Assistant](docs/AI_ASSISTANT.md) | Local preview, authorized context, and delivery boundaries |
| [AI memory and learning](docs/AI_MEMORY_AND_LEARNING.md) | Memory scope, continuous learning, and controlled adaptation |
| [AI governance and security](docs/AI_GOVERNANCE_AND_SECURITY.md) | AI entitlements, oversight, autonomy, and security |
| [Dashboard](docs/DASHBOARD.md) | Operational widgets, reporting definitions, and demo capabilities |
| [Personalization](docs/PERSONALIZATION.md) | Favorites, Quick Create, Dashboard layout, columns, and workspace preferences |
| [Order lifecycle](docs/ORDER_LIFECYCLE.md) | Multi-stop operations, configurable columns, and planned quick actions |
| [ETA and alerts](docs/ETA_AND_ALERTS.md) | Manual estimation without GPS and independent alert severity |
| [Split Order](docs/SPLIT_ORDER.md) | Relay legs, handover, trailer handling, POD, and shipment integrity |
| [Platform administration](docs/PLATFORM_ADMINISTRATION.md) | Internal administration, company feature access, controlled support, and commercial scope |
| [Data protection](docs/DATA_PROTECTION.md) | Backup and recovery requirements, production isolation, and record recovery |
| [Audit trail](docs/AUDIT_TRAIL.md) | Business history, administrative events, write reliability, and audit access |
| [Security](docs/SECURITY.md) | Security and privacy requirements and future verification |
| [Development log](docs/DEVELOPMENT_LOG.md) | Setup and completed development work |
| [M02 QA report](docs/M02_QA_REPORT.md) | Foundation verification, findings, and owner closure checks |
| [M03 readiness](docs/M03_READINESS.md) | Reusable foundations, open decisions, and proposed implementation sequence |
| [M03 implementation plan](docs/M03_IMPLEMENTATION_PLAN.md) | Proposed subtasks, dependencies, acceptance criteria, and owner decisions |
| [M03 architecture proposal](docs/M03_ARCHITECTURE_PROPOSAL.md) | Proposed service, tenancy, identity, authorization, audit and data boundaries |
| [Threat model](docs/THREAT_MODEL.md) | Proposed trust boundaries, mitigations and verification evidence |
| [Infrastructure and costs](docs/INFRASTRUCTURE_AND_COSTS.md) | Proposed environment options, local database setup and illustrative costs |
| [Funding](docs/FUNDING.md) | Grant, eligibility, expense, and evidence tracking |
| [Decision record](docs/DECISIONS.md) | Confirmed and proposed decisions |
