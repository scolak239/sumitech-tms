# Product vision

## Confirmed direction

SumiTech TMS will serve transportation and logistics companies as a commercial software-as-a-service product. Its goal is to centralize operational, administrative, financial, and transportation work and reduce repetitive manual tasks. The product should grow to serve multiple independent companies with secure access to each company's own data.

SumiTech is building the product independently as a bootstrapped business. The product should remain modular, maintainable, and practical for a solo founder to develop. Accessibility, security, and privacy are part of the design from the start.

## Confirmed product experience

**Keep it simple. Make it powerful.** Design for transportation professionals who spend 8–10 hours per day in operational software. Make frequent work fast to find, keep information readable across long shifts, and use consistent, accessible interaction patterns across modules. [UX principles](UX_PRINCIPLES.md)

The Global Command Center is a core capability for finding available pages and actions, with authorized record discovery to follow as business modules ship. The owner confirmed a free-form SumiTech AI Assistant that adapts to authorized company and personal knowledge, corrections, feedback, and verified outcomes. Future proactive assistance and supported actions use governed autonomy, validated application services, and appropriate confirmation. M02.7 delivers the local conversational preview and documents the boundaries for live capabilities. [AI Assistant](AI_ASSISTANT.md) · [Memory and learning](AI_MEMORY_AND_LEARNING.md)

## Confirmed internal platform direction

The shared product codebase will serve the customer-facing SumiTech TMS and a distinct SumiTech Platform Admin area. Authorized SumiTech personnel will use the internal area to manage companies, user access, feature entitlements, commercial agreements, and controlled support. Tenant-specific combinations of features and commercial terms are administered through configuration. The first customer relationships can be administered and invoiced manually while later automation is evaluated. [Platform administration requirements](PLATFORM_ADMINISTRATION.md)

## Confirmed data protection direction

Transportation companies need to trust the platform with planned loads, operating history, and financial records. Automated, monitored, and tested backups, recovery procedures, and traceability of critical changes are foundational responsibilities. Security, backup, and basic audit capabilities are part of every subscription. Before the platform accepts real customer data, verify that recovery and production access controls work and that critical audit logging is operational. [Data protection](DATA_PROTECTION.md) · [Audit trail](AUDIT_TRAIL.md)

## Future capabilities

| Area | Planned capabilities |
| --- | --- |
| Daily operations | Main dashboard, load and transport order management, dispatch and transportation planning |
| People and assets | Fleet, trailer, driver, and employee management |
| Business relationships | Customer and partner management |
| Financial work | Accounting and financial management, invoicing, and expense management |
| Documents and compliance | Document management, compliance tracking, and expiration notifications |
| Integrations | GPS tracking and external provider integrations |
| Insights and automation | Reports and analytics, AI-powered workflow automation, and notifications |
| Administration | Company administration, user roles and permissions, and system settings |

These capabilities describe the long-term product. The [requirements](REQUIREMENTS.md) define the initial scope and the [roadmap](ROADMAP.md) gives the planned sequence.

## Future mobile application

The mobile vision is one application with role-based functionality for company owners, management, dispatchers, administrative staff, and drivers. Each user will have access only to the functionality and information authorized for their role. Mobile development is planned for M12.

## Future GPS and telematics integrations

The product should let transportation companies connect eligible existing GPS and telematics providers so they can keep their existing hardware where practical. Evaluate providers individually for documented APIs, authorized access, coverage, contractual terms, and cost. Treat API availability and pricing as facts to verify before selecting a provider.

## Assumptions to validate

- A focused web pilot can test the core transport workflow before the product expands into mobile, accounting, or integrations.
- Prospective customers will help identify which repetitive tasks justify automation and which workflows require human review.

The first customer segment, operating geography, and pilot workflows remain open. See the [open product questions](REQUIREMENTS.md#open-product-questions).
