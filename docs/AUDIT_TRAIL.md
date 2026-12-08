# Audit trail and business activity history

## Confirmed audit responsibilities

Critical business actions must be traceable, and privileged actions must be attributable to the acting person or system. Use a centralized audit event architecture with tenant-scoped access and durable attribution. Basic audit and security capabilities are available across subscription plans. [Data protection requirements](DATA_PROTECTION.md)

| Information type | Purpose |
| --- | --- |
| Business activity history | Explain important changes to a business record to authorized users. |
| Company audit logs | Support authorized cross-record accountability and investigation within the company. |
| Platform administrative and security audit logs | Record privileged changes, support access, security events, and recovery operations for separately authorized review. |
| Application diagnostics | Support troubleshooting and operational health with limited technical context. |
| Product analytics | Support approved product measurement with minimized data for the defined purpose. |

Keep diagnostics and analytics separate from accountable business and security history. Exclude invasive employee surveillance and unnecessary activity tracking.

## Business record history

Provide a consistent **History** interface for critical records across the relevant modules. Show authorized users who acted, what happened, and when. Display the business effect and relevant changes where permitted. Human, integration, AI-assisted, and automated actions should be distinguishable.

| Area | Examples to record when applicable |
| --- | --- |
| Transport orders | Creation, modification, cancellation, deletion, restoration, status changes, and rate changes |
| Planning and dispatch | Assignment, reassignment, and unassignment of drivers, vehicles, trailers where applicable, and responsible dispatchers. Audit dispatch actions and instructions sent to drivers. [Order resource assignment](REQUIREMENTS.md#resource-assignment-and-dispatch) |
| Execution | Pickup and delivery confirmations and resulting status changes |
| Financial records | Expense modifications and invoice creation, issuance, sending, and correction |
| Documents | Document changes and record links where relevant |
| Automated sources | Integration-driven changes, AI-assisted actions, and automated workflow actions |

Use the module's approved lifecycle policy to interpret cancellation, correction, deletion, and restoration. Surface recoverability through a permission-controlled Recycle Bin for eligible records. [Safe deletion and recovery](DATA_PROTECTION.md#safe-deletion-and-recovery)

## Administrative and security events

| Area | Events to plan |
| --- | --- |
| Authentication and account lifecycle | Authentication events, failed login attempts, password reset operations, session revocation, and account suspension and reactivation |
| Access and company controls | Permission changes, company ownership changes, and feature entitlement changes |
| Commercial and privileged actions | Pricing changes, support impersonation session activity, sensitive administrative access, and security configuration changes |
| Data protection | Critical data exports, backup and restore operations, and other privileged recovery actions |

Record denied and failed outcomes where relevant to accountability. Preserve both the original administrator and the effective user when auditing support access. [Platform administration requirements](PLATFORM_ADMINISTRATION.md#controlled-support-access)

## Central audit event architecture

Capture the following fields as applicable to the event and its approved purpose.

| Field | Requirement |
| --- | --- |
| Event identifier | Unique event identifier for durable reference and deduplication. |
| Tenant identifier | Identify the tenant for tenant-scoped events. Represent a platform-wide event with explicit platform scope. |
| Actor and actor type | Identify the authenticated or registered actor. Support human users, platform administrators, integrations, API clients, AI assistants, and automated system processes. |
| Effective user and original administrator | Identify the user on whose behalf an action occurred where applicable. During impersonation, retain the original administrator identity separately from the effective user. |
| UTC timestamp | Store the event time in UTC. Apply locale and time zone preferences when displaying it. |
| Action and resource | Record the action type, resource type, and resource identifier where known. |
| Previous and new field values | Capture relevant, approved changes. Redact or summarize fields according to audit purpose and access rules. |
| Source and correlation | Identify the action source, such as a UI, API client, integration, assistant, or workflow. Store a request or correlation identifier when available. |
| Outcome and reason | Record the outcome and a reason where the action requires one. Use controlled reasons or appropriately minimized text. |

Store no passwords, authentication tokens, API keys, or unnecessary sensitive information in audit records. Treat field changes, reasons, identifiers, and exports as potentially sensitive and apply purpose, access, and retention controls accordingly.

### Critical write reliability

Critical successful business mutations and their audit records must commit atomically or use an equivalent reliable transactional mechanism. Prevent silent loss of critical events.

A proposed design writes the mutation and its audit event in the same transaction. If a separate audit destination is chosen, consider a durable transactional outbox committed with the mutation, monitored delivery, and deduplication by event identifier. A critical mutation requires durable audit evidence before success is reported. Where an operation is denied or fails, record the actual outcome through an appropriate audit path without claiming a completed business change.

Keep the event transport, storage design, and failure handling subject to implementation review. Include interrupted writes, delivery failures, delayed delivery, and retries in verification.

## Access, integrity, and retention

| Visibility level | Authorized scope |
| --- | --- |
| Record-level activity history | Show business changes for an individual record to users authorized for that record and relevant fields. |
| Company-level audit logs | Allow separately authorized company users to search, filter, and export permitted audit records for their own company. |
| Platform-level administrative and security audit logs | Allow authorized platform personnel to investigate privileged, security, and recovery events within their assigned scope. |

- Use append-only audit architecture with restricted modification and deletion permissions. Evaluate tamper-evident or immutable storage for critical security events where appropriate. Customer users and company owners have no authority to arbitrarily rewrite or delete audit history.
- Enforce tenant and field restrictions on history, search, filters, and exports. Audit privileged actions and critical exports, including their scope and outcome.
- Define configurable retention periods by purpose and event class. Apply GDPR-compatible data minimization and keep personal information only for a defined purpose and approved duration. Plan authorized retention and privacy handling outside routine customer or administrator editing workflows. [GDPR text](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng)

## Delivery and open decisions

M03 establishes the centralized foundation and authentication and administrative audit events. M04–M12 integrate reliable events and record history as modules ship. M13 tests integrity, access boundaries, and recovery. Critical audit logging and verified production access controls are required before real customer data is accepted. [Roadmap](ROADMAP.md#data-protection-and-audit-delivery)

- Confirm which mutations are critical for each module, which field changes to record, and how to display meaningful history without unnecessary personal data.
- Approve event storage and delivery, access and export permissions, retention schedules, and the scope of tamper evidence or immutability.
- Decide how to verify audit continuity after full and tenant-specific recovery, including events written after the selected recovery point.
