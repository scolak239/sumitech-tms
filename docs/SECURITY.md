# Security and privacy

## Confirmed development rules

- Use synthetic data during development and demonstrations.
- Never commit passwords, tokens, credentials, API keys, or sensitive customer information. Keep secrets and sensitive details out of logs, tool output, and documentation.
- Use original implementation and authorized resources. Do not use proprietary source code, confidential information, internal documentation, customer data, or other protected third-party resources.
- Review changes for security and privacy throughout development. Base claims of GDPR compliance or production readiness on appropriate verification.

## Confirmed system requirements

| Area | Requirement |
| --- | --- |
| Tenant isolation | Enforce company boundaries on every tenant-scoped operation, including future exports, documents, jobs, and integrations. |
| Authentication | Use secure authentication and session management. Define account lifecycle and recovery before implementation. |
| Authorization | Evaluate permissions on the server for each protected operation. Apply role-based access, deny by default, and grant the least privilege needed. |
| Input and web security | Validate external input on the server and design protection against common web vulnerabilities, including injection, cross-site scripting, and cross-site request forgery where relevant. |
| Secrets | Control access to credentials and define storage, rotation, and revocation for each environment before use. |
| Audit logging | Capture approved security and business events with tenant context. Restrict access, protect log integrity, and limit sensitive data in event payloads. |
| Privacy and retention | Identify what personal data is needed, how it is used, and how long it is retained. Plan deletion and request handling against applicable GDPR requirements. |
| Backup and recovery | Define recovery objectives, protect backups, and verify that restore procedures preserve data integrity and tenant isolation. |

## Proposed verification for implementation

- Model threats and trust boundaries for features that handle identities, tenant data, documents, and external services.
- Test authorized and denied operations, including access attempts involving distinct synthetic tenants and roles.
- Review secret exposure, dependency changes, logging behavior, validation, and session handling as those surfaces are introduced.
- Before handling real customer data, establish and verify the applicable privacy obligations, retention and deletion processes, incident response, access controls, and recovery procedures.

## Open security decisions

Identity and session design, tenant enforcement, audit events and retention periods, hosting and data residency, backup and recovery objectives, and incident ownership require owner review. The M01 documentation establishes requirements. System controls will be implemented and verified in later approved work.
