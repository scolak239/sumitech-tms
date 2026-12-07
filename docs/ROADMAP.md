# Development roadmap

The roadmap gives the intended sequence of work. Milestone scope will be refined with the owner as workflows and dependencies become clearer. The sequence carries no fixed deadlines.

| Milestone | Focus |
| --- | --- |
| M01 - Project Foundation | Establish project scope, documentation, decision records, security expectations, and development practices. Initialize Next.js at the repository root, add a temporary development landing page, and verify installation, linting, types, the build, and the local server. |
| M02 - Application Shell & UI Design | Design and build the responsive application shell, dashboard, navigation, and shared UI patterns with synthetic data once approved. Install shadcn/ui as the UI component foundation. |
| M03 - Authentication & Company Management | Define company membership and permissions, approve the identity and tenancy design, and verify authenticated company access. |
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

After M01 verification, review the foundation with the owner and agree on the M02 application shell scope and acceptance criteria.
