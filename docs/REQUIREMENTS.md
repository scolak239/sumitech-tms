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

## Proposed initial product scope

Use M02 to design the responsive web application shell and shared UI patterns with synthetic content. Use M03 to establish authentication and company management before handling company-scoped records. A candidate pilot would then let authorized staff manage a basic transport order, plan its dispatch, and refer to relevant fleet, driver, customer, or partner information. The owner will confirm the pilot boundary, workflows, and acceptance criteria before implementation.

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
