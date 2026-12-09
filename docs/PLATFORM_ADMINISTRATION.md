# Platform administration requirements

## Confirmed product boundary

SumiTech TMS uses one shared application codebase across independent customer companies. Registered functionality is configured per company in that shared application. Individual customers use the shared deployment model.

| Application area | Users and purpose |
| --- | --- |
| SumiTech TMS | Customer-facing application for company operations. Company membership and effective permissions govern access in the active company. |
| SumiTech Platform Admin | Internal application area for authorized SumiTech personnel. It requires separate privileged authorization for its routes, data, and actions. Customer accounts and company ownership confer no Platform Admin privileges. |

This boundary extends the existing modular monolith. Platform Admin route structure, identity and session design, and the details of persistence are implementation decisions. [Architecture](ARCHITECTURE.md)

The owner accepted the M02.1A architectural direction, including centralized feature entitlements, the permission hierarchy and multi-company memberships, controlled support sessions, configurable commercial management, and the expanded M03 scope. Permission matrices, entitlement precedence edge cases, commercial terms, retention policies, and production infrastructure remain subject to future implementation review. [Decision record](DECISIONS.md)

## Long-term Platform Admin capabilities

| Area | Planned capabilities |
| --- | --- |
| Platform operations | Platform dashboard, system health, announcements, and internal platform settings |
| Company and identity | Company management, user management, and role and permission management |
| Features | Feature registry, company feature entitlements, integration management, and feature rollouts |
| Commercial | Plans and packages, pricing management, subscription management, billing management, and trials and discounts |
| Service and oversight | Customer support, usage analytics, and administrative audit logs |
| Data protection | Backup & Recovery Center |

These capabilities support future SumiTech operational, commercial, customer success, support, sales, finance, product, and technical teams. Initial product delivery depends on the approved minimum foundation and an operable manual commercial process. The long-term capabilities can be delivered in stages. [Delivery boundaries](#delivery-boundaries)

## Company and user management

- Support multiple company memberships per user. Keep account identity and status distinct from company membership, ownership, and permissions. Evaluate effective permissions in the selected company for each tenant-scoped operation.
- Provide authorized platform staff with company and user management, including verified ownership transfers and the account lifecycle controls below. Extensions that affect every membership, such as a global suspension, require the relevant platform authority and review of ownership impact.
- Provide a consolidated, permission-filtered administrative view. A user with several memberships can be found once, then examined in the context of an authorized company.

### Global administrative search

Search by user name or email, company name or identifier, user identifier, company owner, and subscription identifier. The scope of customer records and fields returned depends on the administrator's authorized responsibilities. Apply this scope to results, counts, suggestions, and direct access to the consolidated view.

| Consolidated view area | Details subject to authorized visibility |
| --- | --- |
| Account | User identity and account status, company memberships, account activity, and active session summaries |
| Company | Company owner, subscription, pricing configuration subject to administrative permissions, feature entitlements, company feature overrides, and navigation availability |
| Authorization | Owner privileges and permissions, individual user permissions, and effective user permissions in the selected company |
| History | Administrative change history and support history |

Restrict session details to operational metadata. The platform search belongs to Platform Admin. The customer Global Command Center uses customer-scoped pages, actions, and records. [Navigation](NAVIGATION.md)

### Account lifecycle and recovery

Plan privileged operations to create and edit users, send secure password reset links, require password changes, resend verification emails, unlock accounts, suspend and reactivate accounts, revoke active sessions, perform secure MFA recovery, and execute verified company ownership transfers.

Authorize and audit password resets and recovery operations, including MFA recovery. Recovery is a controlled workflow for the user and administrator. Existing passwords, reset tokens, session secrets, MFA secrets, and recovery codes are unavailable to administrators. A proposed recovery design uses expiring, single-use links delivered through a verified channel and reviews existing sessions after a reset.

## Confirmed permission hierarchy

Use deny-by-default authorization and enforce each protected operation server-side. Separate platform personnel privileges from customer-company roles, even when a person has access to both areas.

| Actor | Authority and guardrails |
| --- | --- |
| Authorized SumiTech platform administrator | With the specific platform permission, may change commercial entitlements, subscription plans, company-specific pricing, owner privileges, platform-controlled feature access, and company ownership assignments. Access is scoped by function, company, and data required for the task. |
| Company owner | May manage regular user permissions within delegated authority and company entitlements. Platform-controlled owner privileges and assignments use the authorized platform workflow. |
| Authorized company manager | May manage regular user permissions within delegated authority and company entitlements. Grants stay within the manager's delegable permissions, including when a role contains several permissions. |
| Regular company user | May use authorized functionality in the active company, subject to feature availability, company settings, and effective user permissions. |

Company owners and managers can configure only features available under company entitlements and their delegated authority. Protect against privilege escalation, unauthorized ownership changes, and removal of the last valid company owner. A proposed ownership workflow verifies the transfer and evaluates affected owners together so an ownership change, membership removal, or account suspension cannot leave a company without a valid owner.

### Proposed internal roles

These roles are candidates. Grant only the permissions and customer data needed for each responsibility and preserve separation of duties across changes, approvals, support, and audit review.

| Role | Candidate area of responsibility |
| --- | --- |
| Super Admin | Exceptional platform governance and privileged access administration with strong oversight |
| Customer Success | Authorized company onboarding, account context, and adoption follow-up |
| Customer Support | Authorized diagnostics and support history. Support sessions require a dedicated permission and separate controls. |
| Sales | Authorized plan and quote context and proposed commercial changes |
| Finance | Authorized pricing and billing administration, invoicing, and history |
| Product Management | Feature catalogue, rollout proposals, and appropriately scoped usage analytics |
| Engineering | Authorized integration and system health diagnostics and scoped technical operations |

## Feature entitlement architecture

### Confirmed control types

| Control | Purpose |
| --- | --- |
| Commercial feature entitlement | Determines whether the company has the right to use a feature. |
| Operational feature flag | Controls technical or safety availability and rollout independently of purchase. |
| Subscription plan default | Supplies baseline entitlements for the company's effective plan version. Add-ons can supply additional approved grants. |
| Company-specific override | Allows a separately authorized platform grant or denial for a particular company. |
| Company configuration | Controls how an entitled feature is enabled or configured for that company. |
| User roles and permissions | Authorize particular operations within the selected company's enabled capabilities and record scope. |
| Temporary and trial access | Supplies approved grants for a defined time window. |
| Beta feature availability | Restricts availability to eligible companies or cohorts. |

Support per-company activation and deactivation of registered features through configuration, feature dependencies, and safe deactivation. Deactivation preserves existing customer data. Plan the effect on dependent modules, new writes, scheduled work, integrations, and authorized historical access before applying a change. Retention and deletion follow a separate authorized policy.

### Proposed evaluation and precedence

Evaluate the requested operation on the server against the current actor, company, feature, and effective time. This order is a proposal for owner review.

1. **Verify context.** Require a verified company and applicable authorization context, including an active account and eligible membership for customer operations. Deny when required context or feature registration is missing.
2. **Apply availability gates.** An operational or safety disablement blocks access. Apply rollout and beta eligibility as availability gates. Flags and beta enrollment alone grant neither commercial entitlement nor user permissions.
3. **Resolve the company entitlement.** Start with the effective plan version, add-ons, and valid time-limited trial or temporary grants. Apply authorized company overrides. An effective explicit denial wins over grants. An effective allow can grant a feature absent from the plan, subject to the other gates. A time-limited grant falls away at expiry, leaving any independently valid grants. Deny when no valid grant exists or when the configuration cannot be resolved safely.
4. **Apply company settings and dependencies.** Treat a company disablement, missing required configuration, or unavailable prerequisite as a denial for affected operations. Reject invalid or cyclic dependencies in the registry. Enabling one feature grants no implicit access to prerequisite actions.
5. **Authorize the operation.** Resolve the user's effective permissions and resource scope in the active company. Enforce delegated authority and any applicable explicit permission denials. Missing operation permission or resource access results in denial.

Expose a limited capability result for customer presentation. Expose grant sources, the effective period, and denial reasons only in appropriate authorized diagnostic views. Re-evaluate when membership, entitlement, flags, company context, permissions, or grant expiry changes. Decide how changes propagate to sessions and caches before implementation.

### Dynamic customer application

Personal dashboard layouts, column visibility, favorites, recent pages, and landing choices are individual preferences. Apply the same effective company policy before presenting or activating any of them. M02.6 uses a synthetic browser-local demonstration. M03 will define authenticated preference persistence with separate personal and company ownership. [Preference scope](PERSONALIZATION.md#preference-scope-and-entry)

Use the same access policy for sidebar navigation, Global Command Center results, favorites, recent pages, Quick Create actions, dashboard widgets, direct application routes, API endpoints, AI Assistant actions, and future mobile applications. Navigation and dashboard widgets should adapt to responsibilities and effective permissions. Clear or hide stale entries when capability or company context changes. Protected operations always receive a server-side authorization check.

M02 may prepare a local navigation registry and a mock capability context with explicitly labeled synthetic data. These are demonstration mechanisms. Production access decisions belong to the server-side policy. [Customer navigation](NAVIGATION.md#dynamic-customer-navigation)

## Controlled support access

### Confirmed safeguards

The future **Login as User** capability uses a dedicated authorized support session within one company, with the original administrator identity preserved. Customer credentials are never used. The support session has the following requirements.

- Require a dedicated impersonation permission, strong administrator authentication with MFA, a mandatory reason, and a linked support ticket where applicable.
- Require appropriate customer authorization and privacy safeguards. Use an explicitly time-limited session with a persistent visible support banner and immediate session termination.
- Default to read-only. Require explicit authorization for any eligible write access. Limit effective access to the intersection of the target user's permissions, the support session's granted scope, and support restrictions in the selected tenant.
- Restrict sensitive security, financial, and destructive operations. Protect authentication secrets and enforce tenant boundaries. Allow each permitted operation only while the administrator, target user, and support session remain eligible.
- Audit requests, authorization, starts, access and actions, denied attempts, write authorization, termination, and expiry. Preserve the administrator, target, company, reason, ticket reference where applicable, time, and outcome while protecting sensitive information.

### Review before implementation

Review the customer authorization and notification process, GDPR roles and applicable lawful basis, contractual instructions for support, data minimization, audit retention and access, and the need for a privacy impact assessment. Record the approved workflow and threat model and verify the protections before opening support access to real customer data. Treat customer authorization as a product safeguard and evaluate applicable privacy obligations separately. [Security and review requirements](SECURITY.md#privileged-support-and-privacy-review) · [GDPR text](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng)

## Backup & Recovery Center

Plan a separately authorized Platform Admin area for backup health monitoring, last successful backup, backup history, recovery-window visibility, backup failure alerts, restore test results, storage monitoring, and recovery operation history.

Provide controlled recovery requests, explicit recovery approval, and a tenant-specific recovery workflow. Validate the approved scope and recovery point in an isolated environment before authorizing the result for production use. Ordinary administration exposes scoped requests and status. Restore and destructive operations require separate authorization and audit attribution. [Data protection and recovery workflows](DATA_PROTECTION.md#authorized-recovery-workflows) · [Audit trail](AUDIT_TRAIL.md)

## Commercial management

The owner confirmed that Basic excludes the AI Assistant. Designated higher-tier entitlements can configure assistant, memory, analysis, actions, automation, budget, and usage. Fundamental AI protections are mandatory across packages. Company enablement and individual access can restrict an entitlement. The future company AI Activity Center and authorized conversation review are company-scoped responsibilities with dedicated permissions. Internal support follows the approved exceptional access process. [AI entitlement and governance](AI_GOVERNANCE_AND_SECURITY.md)

| Area | Confirmed capability requirements |
| --- | --- |
| Catalogue and entitlements | Configurable subscription plans, plan versions, feature bundles, and individual add-ons |
| Price model | Company-specific pricing, per-user pricing, per-vehicle pricing, usage-based pricing, and one-time charges |
| Terms | Monthly and annual billing, discounts, promotional periods, trial periods, integration activation fees, and custom enterprise agreements |
| History and protection | Billing history, pricing history, effective dates, and protection for existing customer pricing |

Keep commercial prices in controlled configuration. Preserve effective terms when catalogues change and keep the history required to explain charges. A proposed model associates a company with agreed effective-dated plan and price versions. Changes to agreed terms require an authorized transition. Invoice history should retain the terms used at billing time.

Platform billing concerns the relationship between SumiTech and its customer companies. Customer transport invoicing belongs to the customer-facing accounting and financial workflows. [Roadmap](ROADMAP.md)

Distinguish a fee for activating an existing feature or integration from separately agreed fees for custom development or implementation of an integration. Record and invoice these categories distinctly. Support manual commercial administration and invoicing for the first customers before approving automation. Package names, prices, payment providers, commercial terms, usage measurement, and discount composition remain open.

## Delivery boundaries

| Stage | Responsibility |
| --- | --- |
| M02 | Documentation, design system, customer-facing shell, and a future-ready navigation model using clearly identified synthetic demonstrations. M02.1A and M02.1B extend the documentation before M02.2. |
| Approved M03 direction | Authentication, company and user management, company memberships, the minimum viable Platform Admin foundation, feature registry, company entitlements, role-based authorization, and secure account lifecycle foundations. Identity, persistence, and infrastructure implementation retain their approval gates. |
| Later explicitly approved tasks | Advanced support impersonation, advanced pricing and subscription management, automated billing, usage metering, advanced internal administration, and commercial automation. |

## Open questions

1. Which staff can perform or approve high-risk platform changes, and which read, write, and audit scopes does each proposed role require?
2. How are companies initially assigned owners, and who verifies transfers or resolves ownership loss before suspension or offboarding?
3. Which trial and override combinations should be permitted, how should changes propagate, and what historical access should remain available after deactivation?
4. What search, audit, retention, and session details should the minimum M03 administration experience expose?
5. How should customers authorize, view, and end support access, and what session limits and write exceptions will be approved after privacy and security review?
6. Which commercial terms, currencies, price protection rules, and manually invoiced charges are needed for the first customers?

See the [approved M03 direction](ROADMAP.md#approved-m03-direction) and the [decision record](DECISIONS.md).
