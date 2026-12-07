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

## Proposed backend capabilities

| Capability | Proposed direction |
| --- | --- |
| Persistence | PostgreSQL is the planned database. Implementation, tenancy, and database enforcement require approval. |
| Server API | A validated, authenticated server-side boundary for clients and approved integrations |
| Identity and access | Secure authentication, company membership, and role-based permissions with server-side enforcement |
| Audit logging | Record security and business events needed for accountability, with controlled access and retention |
| Background processing | Add processing for approved workloads that need asynchronous execution |
| Integration adapters | Isolate approved provider-specific APIs, credentials, and data transformations behind module interfaces |

Database implementation, authentication providers, hosting, and other backend infrastructure require explicit owner approval. See the [decision record](DECISIONS.md) and [security requirements](SECURITY.md).

## Assumptions and open decisions

- One application deployment is expected to be manageable during early development. Revisit the deployment model when usage, reliability, or operational requirements warrant it.
- M02 will define the application shell's routes, navigation, and shared UI conventions within the approved App Router structure.
- The identity provider, session strategy, tenant model, database enforcement, and audit storage design require review before identity or tenant data is implemented.
- Hosting, data residency, backup objectives, background processing, and integration providers remain open pending workload, privacy, and budget requirements.
