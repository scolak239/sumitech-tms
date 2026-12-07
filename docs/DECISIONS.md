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

## Proposed on December 7, 2026

| ID | Proposal | Rationale and open approval points |
| --- | --- | --- |
| D007 | Use PostgreSQL as the planned database and define a secure server-side API. | Provide a relational store and controlled application access. Database implementation, the tenancy model, database enforcement, API boundaries, hosting, and backend infrastructure require separate approval. |
| D008 | Establish secure authentication, company membership, role-based permissions, and audit logging as backend capabilities. | Support controlled and accountable company access. Authentication providers and the identity, session, role, and audit designs require separate approval. |
| D009 | Introduce background processing when required and use adapters for approved external providers. | Support justified asynchronous workloads and keep provider details outside transport workflows. Approve individual workloads and providers after evaluating access, cost, and data handling. |

See the [architecture](ARCHITECTURE.md), [requirements](REQUIREMENTS.md), and [security requirements](SECURITY.md) for the design constraints and open questions.
