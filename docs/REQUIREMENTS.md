# Product requirements

## Confirmed M01 scope

- Establish ten English Markdown documents that define the product direction, initial scope, architectural proposals, delivery roadmap, security expectations, funding records, and development rules.
- Use the existing local repository and an initial infrastructure budget of EUR 0.
- Initialize the approved Next.js foundation in the repository root, retain the dependency lockfile, add a temporary development landing page, and verify the setup locally.
- Reserve the application shell, dashboard, navigation, and UI design for M02. External services, database implementation, authentication providers, hosting, and backend infrastructure require separate approval.
- Use synthetic data for development and build the product independently. Protect secrets, sensitive customer information, and third-party protected material.

## Confirmed product requirements

- Serve multiple independent transportation and logistics companies through a commercial SaaS product.
- Keep tenant data isolated and enforce role-based access and other authorization server-side. Apply least privilege, secure authentication, input validation, and protection against common web vulnerabilities.
- Plan for secure secret management, audit logging, data retention, GDPR requirements, and backup and recovery. Substantiate production-readiness and compliance claims through appropriate verification.
- Design a responsive, accessible web interface. Use strong typing, reusable components, separate responsibilities, and minimal dependencies where practical.
- Maintain security and quality assurance throughout development.

## Confirmed M02 scope and UX requirements

- M02.1 establishes the permanent UX philosophy, navigation requirements, and approved starting visual direction in documentation. M02.2 and later implementation stages require owner approval to begin.
- Design the shell and dashboard with synthetic content for long-duration operational use. Prioritize readable information, consistent interactions, fast navigation, and short paths to frequent work.
- Target WCAG 2.2 AA. Support keyboard use, visible focus, screen readers, accessible forms and validation, readable contrast and typography, responsive layouts, and reduced motion. English is the initial application language. Components must support localized strings and configurable date, time, number, and currency formatting. [UX principles](UX_PRINCIPLES.md)
- Support light, dark, and system appearance preferences and compact and comfortable density. Represent statuses through semantic colors and text or icon cues. Use the approved starting direction and review exact visual refinements in rendered components. [Design system](DESIGN_SYSTEM.md)
- Provide the Global Command Center from every application page. M02 covers local discovery of available pages and actions. Business record search follows its relevant modules and must enforce permissions and tenant isolation. [Global Command Center](NAVIGATION.md#global-command-center)
- Deliver the free-form, clearly disclosed local AI Assistant preview in M02.7. Future assistance includes tenant-scoped memory, controlled learning, proactive assistance, and authorized workflows. Basic excludes AI entitlement. Consequential actions require application validation and confirmation where mandated. Conversation review needs explicit authorization, purpose, privacy safeguards, and audit. Live data, providers, memory, and business execution belong to separately approved work. [AI Assistant](AI_ASSISTANT.md) · [Governance](AI_GOVERNANCE_AND_SECURITY.md)
- Submit with Enter or Send and use Shift+Enter for a newline. Open clear, eligible Assistant navigation in a new tab with independent validation at arrival, preserved demo context, and an accessible fallback if the browser blocks the tab. In M11, support natural follow-ups grounded in authorized context and execute clear, authorized, low-risk requests without redundant confirmation. [Assistant interaction](AI_ASSISTANT.md#navigation-and-provider-boundary)

## Confirmed platform administration requirements

- Use one shared application codebase across customer companies, with separate customer-facing and privileged Platform Admin areas. Keep platform staff permissions and customer-company permissions independent.
- Support users with multiple company memberships, scoped administrative search, and consolidated account, company, access, session, and support history. Apply permission checks to search and sensitive fields such as pricing.
- Configure company feature entitlements, technical availability, and company settings independently of user permissions. Apply a consistent access policy across customer presentation and protected web, API, assistant, and mobile operations. Deactivation preserves customer data.
- Restrict changes to commercial entitlements, plans, company pricing, owner privileges, platform-controlled features, and ownership to specifically authorized staff. Enforce customer delegation limits and protect the last valid company owner.
- Authorize and audit account recovery and support access. Later **Login as User** must use a dedicated, time-limited, read-only-by-default support session with MFA, customer authorization, visible notice, revocation, and separate administrator and target identities.
- Support configurable, effective-dated commercial terms, pricing history, and existing customer pricing protection. Plan manual administration and invoicing for the first customers, with billing automation remaining a later approval.

M02.1A documents these requirements. M02 may prepare future-ready customer navigation and synthetic capability demonstrations. The minimum viable Platform Admin, company memberships, feature registry, entitlements, role-based authorization, and secure account lifecycle are part of the approved M03 direction. Detailed permissions, entitlement precedence edge cases, and implementation choices remain open. [Full platform requirements](PLATFORM_ADMINISTRATION.md) · [Approved M03 direction](ROADMAP.md#approved-m03-direction)

## Confirmed data protection and audit requirements

- Separate development, staging, and production databases and credentials. Use synthetic data for routine engineering and test work. Restrict production access, protect credentials, and explicitly authorize and audit emergency access.
- Automate, monitor, and verify encrypted isolated backups for databases, documents and objects, and required application configuration. Support point-in-time recovery, full database recovery, and controlled tenant recovery. Test restores and protect risky migrations with verified recovery points.
- Define module-specific retention, correction, and safe deletion policies. Record deletion and restoration history for eligible business records. Provide permission-controlled recovery and clear previews and confirmations for bulk actions.
- Make critical business mutations and their audit records atomic or equivalently reliable. Provide permission-aware record, company, and platform audit views with data minimization, restricted modification, and authorized retention and exports.
- Include security, backup, and basic audit capabilities across plans. Require operational production backups, successful restore tests, critical audit logging, and verified production access controls before accepting any real customer data. Recovery and retention targets require approval and validation. [Data protection](DATA_PROTECTION.md) · [Audit trail](AUDIT_TRAIL.md)

## Proposed initial product scope

Use M02 to design the responsive web application shell and shared UI patterns with synthetic content. Use M03 to establish authentication and company management before handling company-scoped records. A candidate pilot would then let authorized staff manage a basic transport order, plan its dispatch, and refer to relevant fleet, driver, customer, or partner information. The owner will confirm the pilot boundary, workflows, and acceptance criteria before implementation.

M02.6 covers capability-filtered personal Favorites, the Create Order preview shortcut, local navigation defaults, recent page presentation, and Dashboard widget and column choices. Live record previews and editing, filters, and shared table views follow the relevant business modules. [Personalization](PERSONALIZATION.md) · [Productivity scope](UX_PRINCIPLES.md#proposed-productivity-and-personalization-scope)

## Order management, dispatch, and dashboard

### Navigation and order views

Use the expandable Manage Orders group in Operations. The navigation requirements define its six destinations, shared filtered views, and considerations for permission-aware counters. [Manage Orders navigation](NAVIGATION.md#manage-orders)

### Confirmed operational lifecycle

Use **Pending Assignment**, **In Route**, **Arrived at Pickup**, **Departed from Pickup**, **In Transit**, **Arrived at Delivery**, **Departed from Delivery**, and **Departed Empty** as operational statuses. Retain **Completed** and **Cancelled** as management outcomes. **Assigned Orders** is the navigation view for assigned and active orders. Use **In Route** once the driver, truck, and trailer where applicable are assigned. Physical movement, dispatch instructions, acceptance, and loading have separate operational events or confirmations.

Record repeated arrivals and departures per stop. Support **Depart Only**, **Depart & In Transit**, and starting transit later as distinct event paths. At delivery, capture arrival separately from final delivery and completion. Confirm actual departure, POD upload or receipt where applicable, trailer handling, cargo state, and optional notes. Allow an already-occurring physical departure to be recorded with a separate alert for missing required POD. Confirm completion only after applicable cargo, document, stop, and shipment requirements are satisfied. Finalize valid transitions, cancellation, and exceptions during M04 and M05. [Order lifecycle](ORDER_LIFECYCLE.md)

Support orders planned weeks or months in advance and future bulk creation and imports. Resource assignment and sending dispatch instructions to the driver are distinct actions.

Keep scheduled, estimated, actual, and recorded times distinct and identify the actor, source, applicable stop, and relevant notes for operational events. Plan pickup and delivery dwell, elapsed transport time, delays, and detention. Use separate evidence for verified driving time and driver hours. [Audit trail](AUDIT_TRAIL.md#business-record-history)

### Resource assignment and dispatch

Associate transport orders with a driver, a truck or other suitable vehicle, a trailer where applicable, and a responsible dispatcher. Support equipment configurations that operate without a trailer. Plan quick assignment and reassignment from the order list.

Future assignment validation must cover resource availability, overlapping assignments, equipment compatibility, maintenance restrictions, and relevant compliance requirements. Audit every assignment, reassignment, unassignment, and dispatch action. [Business record history](AUDIT_TRAIL.md#business-record-history)

### Dashboard order widget

The dashboard Transport Orders widget shows Order ID, Customer, route and appointment times, Driver, Truck, Trailer, Next-stop ETA, current lifecycle status, and Alerts. Identify unassigned resources clearly and distinguish equipment for which a trailer is inapplicable. Show current pending and assigned work across periods and period-specific completed and cancelled counts. Provide links to available order views, upcoming stops, resource snapshots, scheduled activity, and conditional finance and recent activity. Restrict details and counts to effective permissions. [Operational dashboard](DASHBOARD.md)

### Configurable order tables

Plan permission-aware columns for Order ID, Customer, Customer reference, Pickup location and date/time, Delivery location and date/time, Driver, Truck, Trailer, Equipment type, Dispatcher, Status, Rate, Distance, Profit, Created by, and Last updated. Plan column visibility and ordering, saved views, filtering, sorting, and bulk operations. Enforce effective permissions for financial fields such as Rate and Profit on the server, including when a user opens a saved view or requests a bulk operation.

### Manual ETA, alerts, and relay transport

Support manual order and stop ETA updates without GPS, including location and speed inputs, explicit road-distance fallback, and provenance. Distinguish predicted delays from actual late arrivals. [ETA and alerts](ETA_AND_ALERTS.md)

Support planned and confirmed split or relay legs connected to the original commercial shipment. Default the child to the original transport customer, Bill To Customer, shipment reference, agreed shipment rate reference, BOL, pieces, weight, and relevant cargo details. Keep pickup and delivery facilities and the split or handover location distinct from commercial parties. Validate trailer reservation, handover, and partial and final POD independently. A loaded dropped trailer stays unavailable to unrelated shipments.

Plan a Split Order Billing Information section with the current Bill To Customer and number, original agreed shipment rate, and proposed child Bill To Customer. Default to keeping the original Bill To Customer. Require appropriate permission to select another tenant customer by name or number for the child, with in-context customer creation planned where applicable. Preserve the parent billing record, original transport customer, and agreed rate. Leave revenue, charges, and invoices unchanged on override alone. Require explicit validated allocation for separate leg billing, finalize allocation and invoice rules in M08, and audit every billing override and authorized financial change. Preserve transaction integrity and count cargo and commercial amounts once. [Split Order](SPLIT_ORDER.md)

M02.3 covers synthetic capability-aware navigation. M02.5 covers the synthetic dashboard and requirements documentation. Order mutations and persistence, Split Order transactions, trailer operations, POD signatures, billing changes, GPS, routing APIs, and production audit persistence follow the approved module sequence. [Delivery sequence](ROADMAP.md#operational-delivery-dependencies)

## Future features

Mobile, GPS and other external integrations, accounting, documents and compliance, reporting, and AI automation are planned for later work. Their exact scope and sequencing within the roadmap are subject to validation. See the [product vision](PRODUCT_VISION.md) and [roadmap](ROADMAP.md).

## Assumptions to validate

- A web-first pilot is suitable for the first participating companies.
- A narrow order-to-dispatch workflow is a useful starting point for discovery.
- The candidate staff roles in the product vision are useful for discovery. The permission matrix is open.

## Open product questions

1. Which customer segment and operating markets should the pilot serve, and which languages are needed at launch?
2. Which transport order and dispatch workflows must the first pilot cover? What information, status transitions, and exceptions do operators need?
3. How do companies represent subsidiaries, depots, or shared staff? Which users need access to multiple companies, and under what conditions?
4. Which roles, permission boundaries, and onboarding flows are required for the first pilot?
5. Which accessibility, operating scale, and pilot success criteria should guide acceptance?
6. Which information will be collected, how long should it be kept, and which regions or contractual requirements will affect its handling?
7. Which integrations and AI use cases offer enough customer value to justify their cost, access requirements, and review effort?
