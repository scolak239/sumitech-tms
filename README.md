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
| Current milestone | M01 - Project Foundation |

## Current scope

M01 establishes the project documentation and a locally runnable Next.js foundation. The home page identifies the development environment. The application shell, dashboard, navigation, UI design, and shadcn/ui installation are planned for M02.

## Local development

The verified Windows setup uses Node.js 24 and npm 11. Use `npm.cmd` and `npx.cmd` in PowerShell because the existing execution policy blocks `npm.ps1`. Run these commands from the repository root.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the development landing page. Use Ctrl+C to stop the server. M01 runs without environment variables. When a later feature needs local configuration, use the comments in `.env.example` and keep real values in the ignored `.env.local` file.

Run the local checks below. The type check generates Next.js route types before invoking TypeScript.

```powershell
npm.cmd run lint
npm.cmd run typecheck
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
| [Roadmap](docs/ROADMAP.md) | Milestones M01 through M14 |
| [Security](docs/SECURITY.md) | Security and privacy requirements and future verification |
| [Development log](docs/DEVELOPMENT_LOG.md) | Setup and completed development work |
| [Funding](docs/FUNDING.md) | Grant, eligibility, expense, and evidence tracking |
| [Decision record](docs/DECISIONS.md) | Confirmed and proposed decisions |
