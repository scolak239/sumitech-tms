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

## Platform and company authorization

- Enforce separate privileged authorizations for platform personnel and customer-company users, with deny-by-default server checks. Scope platform search, records, pricing fields, sessions, and audit history to the administrator's responsibilities. Company permissions are evaluated in the active membership.
- Reserve changes to entitlements, plans, pricing, owner privileges, platform-controlled feature access, and ownership assignments for appropriately authorized platform staff. Limit company delegation to explicitly delegable permissions and entitled features. Protect against privilege escalation and loss of the last valid company owner.
- Authorize and audit password resets, account recovery, and ownership changes. Preserve audit attribution for platform and customer roles. Keep authentication secrets out of administrative screens and logs.
- Apply the same effective access policy to customer navigation and protected requests. Treat hidden controls and M02 mock capability contexts as presentation. Validate direct requests and re-evaluate after company or access changes. [Platform permission requirements](PLATFORM_ADMINISTRATION.md#confirmed-permission-hierarchy)
- Apply tenant and field authorization to dashboard data, derived counts, activity, alerts, finance, and related order or resource links before exposing any live output. Company switching must replace scoped data. Authorize future stop, ETA, relay, and split operations server-side, validate related order, customer, facility, resource, and document references within the tenant, and retain reliable audit attribution and recovery boundaries. [Dashboard capability boundaries](DASHBOARD.md#order-table-and-capability-boundaries) · [Split integrity](SPLIT_ORDER.md#proposed-transactional-implementation-boundary)
- Treat browser-local personalization as untrusted presentation input. Persist only synthetic preference IDs and choices. Apply effective access independently, including to preference controls, recent history, and destinations at activation. Future account preferences and shared views require tenant, actor, and field checks on the server. [Personalization storage and authorization](PERSONALIZATION.md#storage-and-authorization)

## Privileged support and privacy review

Live AI requires independent server enforcement of effective tenant, user, entitlement, data, and action policy. Validate retrieval, treat retrieved content and model output as untrusted, constrain provider egress and tool execution, and protect both memory and conversation metadata. Dedicated authorized review and controlled support access apply to retained conversations. [AI governance and security](AI_GOVERNANCE_AND_SECURITY.md)

Before implementing **Login as User**, approve a security and privacy review of a dedicated support session. Require strong administrator authentication with MFA, dedicated permission, mandatory reason, ticket linkage where applicable, appropriate customer authorization, visible session banner, an expiry and immediate termination, and read-only access by default. Write access requires explicit authorization. Preserve the original administrator identity, target user, and tenant in administrative audit events.

Limit support access to the authorized support scope and the target user's effective permissions. Restrict sensitive security, financial, and destructive operations. Protect authentication secrets, prevent cross-tenant access, and account for revocation, expiry, and denied operations in audit and test plans. [Controlled support access](PLATFORM_ADMINISTRATION.md#controlled-support-access)

Assess applicable GDPR obligations, customer authorization and notice, contractual support instructions, data minimization, access and retention of audit records, and whether a privacy impact assessment is required. Review tenant switching, session termination, change attribution, and permission changes using synthetic accounts before use with customer data. [GDPR text](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng)

## Production data protection

- Isolate development, staging, and production with separate databases and credentials. Keep routine development and testing on synthetic data. Restrict production schema and destructive operations, use least-privilege application accounts, and test controlled migrations before deployment.
- AI development agents have no production database access. Keep production credentials out of GitHub. Require explicit authorization and audit logging for emergency privileged access.
- Protect encrypted backup storage with separate access controls and deletion safeguards. Verify backup integrity, monitor failures, test restores, and require explicit authorization and isolation for full or tenant-specific recovery. [Data protection requirements](DATA_PROTECTION.md)
- Use append-only audit events with restricted modification and deletion. Evaluate tamper evidence or immutability for critical security events. Apply tenant isolation, minimized field values, authorized search and export, and purpose-based retention. Review recovery and audit retention against applicable GDPR obligations. [Audit integrity and retention](AUDIT_TRAIL.md#access-integrity-and-retention) · [GDPR text](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng)

Require operational production backups, successfully tested recovery, critical audit logging, and verified production access controls before accepting real customer data.

## Proposed verification for implementation

- Model threats and trust boundaries for features that handle identities, tenant data, documents, and external services.
- Test authorized and denied operations, including access attempts involving distinct synthetic tenants and roles.
- Review secret exposure, dependency changes, logging behavior, validation, and session handling as those surfaces are introduced.
- Before handling real customer data, establish and verify the applicable privacy obligations, retention and deletion processes, incident response, access controls, and recovery procedures.

## M03.3 local authentication controls

- Authentication routes require the configured loopback development mode. Browser account mutations require a same-origin request and a typed server operation. Protected account actions resolve a current database session and check account status and inactivity server-side.
- Password reset and email verification use expiring, one-use codes. Invitation credentials are purpose-limited and digest-protected. The dedicated authentication login cannot read tenant tables or modify existing audit records. Generic responses and PostgreSQL limits address enumeration and repeated login and recovery attempts within this synthetic environment.
- Production verification covers HTTPS cookie custody, trusted proxy configuration, external abuse controls, compromised-password screening, approved email, and privileged MFA and recovery. [Authentication foundation](M03_AUTHENTICATION_FOUNDATION.md)

## M03.4 local company controls

- The app authorizes each company request using a Better Auth session, the current verified account, an active company and membership, and an allowed operation. A transaction shares locks on those records through the authorized query or audited selection. Company URLs request scope and are checked independently.
- Forced row-level security and reduced runtime grants protect tenant access. Application connections cannot assume the migration, backup, or guard roles. The authentication login has no tenant table reads. Company responses use private, noncached data. [Tenant foundation](M03_TENANT_MEMBERSHIP_FOUNDATION.md)

## Open security decisions

The owner approved the local authentication foundation. Production identity and session policy, tenant enforcement, audit retention, hosting and data residency, backup and recovery objectives, and incident ownership require verification at their assigned stages.
