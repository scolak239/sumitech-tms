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
| Current milestone | M02 - Application Shell & UI Design |

## Current scope

M01 delivered the project documentation and a locally runnable Next.js foundation. The home page identifies the development environment. The project owner closed M01 after repository synchronization.

M02.1 defines the product's permanent UX principles, accessibility requirements, and approved starting visual and navigation direction. The roadmap lays out the later application shell, Global Command Center, dashboard, personalization, and AI Assistant interface work. [M02 work breakdown](docs/ROADMAP.md#m02-work-breakdown)

M02.1A extends those documents with the internal SumiTech Platform Admin requirements, including company feature access, commercial management, and controlled customer support. The two application areas share one codebase. M02 keeps its customer-facing shell and synthetic demonstrations, while a minimum Platform Admin foundation is part of the approved M03 direction. [Platform administration requirements](docs/PLATFORM_ADMINISTRATION.md)

M02.1B documents protected environments, backup and recovery, safe record deletion, and business and administrative audit requirements. Operational backups, tested recovery, critical audit logging, and verified production access controls are required before accepting real customer data. [Data protection](docs/DATA_PROTECTION.md) · [Audit trail](docs/AUDIT_TRAIL.md)

The owner approved M02.1, M02.1A, and M02.1B as completed documentation stages. **M02.2 — Design System & UI Components** delivered shared UI primitives, persistent theme and density preferences, and the development Component Showcase. The owner accepted the rendered desktop light and dark direction as the design foundation. [Design system](docs/DESIGN_SYSTEM.md)

**M02.3 — Application Shell & Navigation** delivered the approved responsive shell, shared route registry, and three synthetic companies whose navigation varies by capability. **M02.4 — Global Command Center** is complete and owner-approved, including local search for eligible pages and display preferences, workspace-scoped recent destinations, and typo tolerance. **M02.5 — Dashboard** is the next implementation task and awaits separate owner authorization. [Navigation](docs/NAVIGATION.md#global-command-center) · [Roadmap](docs/ROADMAP.md#m02-work-breakdown)

The Manage Orders navigation, order workflows, and dashboard requirements are documented for future stages. [Order and dashboard delivery](docs/ROADMAP.md#order-and-dashboard-delivery)

## Local development

The verified Windows setup uses Node.js 24 and npm 11. Use `npm.cmd` and `npx.cmd` in PowerShell because the existing execution policy blocks `npm.ps1`. Run these commands from the repository root.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the [workspace dashboard](http://localhost:3000/workspace) to review the application shell. Select a demo company to see how its navigation changes. The [landing page](http://localhost:3000) also links to the [Component Showcase](http://localhost:3000/dev/components) in development. The showcase uses synthetic transport records and returns 404 in production. Use the local URL printed by Next.js if the port differs.

Select **Search workspace**, or press `Ctrl+K` on Windows and Linux or `Cmd+K` on macOS. Try `new load`, `waiting orders`, or `theme`. Switch from Demo Transport to Demo Logistics and search `accounting` to see capability filtering. [Search behavior](docs/NAVIGATION.md#m024-local-search)

Use Ctrl+C to stop the server. The foundation, workspace preview, and showcase run without environment variables. When a later feature needs local configuration, use the comments in `.env.example` and keep real values in the ignored `.env.local` file.

Run the local checks below. The type check generates Next.js route types before invoking TypeScript. The command search suite checks ranking, typo tolerance, and capability restrictions.

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test:command-search
npm.cmd run build
```

To preview the production build locally, stop the development server and run `npm.cmd run start`. See the [development log](docs/DEVELOPMENT_LOG.md) for verified versions and setup observations.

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
| [Navigation](docs/NAVIGATION.md) | Proposed sidebar, Global Command Center, and future AI Assistant |
| [Platform administration](docs/PLATFORM_ADMINISTRATION.md) | Internal administration, company feature access, controlled support, and commercial scope |
| [Data protection](docs/DATA_PROTECTION.md) | Backup and recovery requirements, production isolation, and record recovery |
| [Audit trail](docs/AUDIT_TRAIL.md) | Business history, administrative events, write reliability, and audit access |
| [Security](docs/SECURITY.md) | Security and privacy requirements and future verification |
| [Development log](docs/DEVELOPMENT_LOG.md) | Setup and completed development work |
| [Funding](docs/FUNDING.md) | Grant, eligibility, expense, and evidence tracking |
| [Decision record](docs/DECISIONS.md) | Confirmed and proposed decisions |
