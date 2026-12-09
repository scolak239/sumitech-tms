# Data protection, backup, and disaster recovery

## Confirmed protection requirements

Protect customer data as if it were our own business. A transportation company may depend on thousands of planned orders, historical records, and financial and operational documents. SumiTech is responsible for making that data recoverable and its critical changes traceable. Security, backup, and basic audit capabilities are part of the platform baseline for every subscription. Routine development must never result in customer data loss. [Audit trail requirements](AUDIT_TRAIL.md)

## Environment isolation and production access

- Separate development, staging, and production, each with its own databases and credentials. Use synthetic data for routine development, staging, and testing. An authorized incident restore belongs in an isolated recovery environment under production data safeguards.
- Use least-privilege application database identities. Restrict schema changes, destructive operations, and cross-tenant access to explicitly authorized operations. Keep production credentials out of GitHub. Developers have no unrestricted production access, and AI development agents have no production database access.
- Test migrations before deployment with representative synthetic data and exercise the applicable recovery procedures. For risky production changes, require a controlled migration, a verified pre-migration recovery point, and an approved recovery plan.
- Emergency privileged access requires explicit authorization and audit logging. Define the scope and duration, record the reason, actions, and outcome, and end access when the authorized work is complete. [Security requirements](SECURITY.md#production-data-protection)

## Backup architecture requirements

| Area | Confirmed requirement |
| --- | --- |
| Databases | Automate backups, support daily, weekly, and monthly backup policies with configurable retention, and provide point-in-time recovery for production databases. |
| Documents and objects | Back up document and object storage. Validate that the selected recovery point can restore required objects and versions alongside their database references. |
| Application configuration | Recover required application configuration, including its compatible version and dependencies. Keep secrets in approved protected storage and validate that authorized recovery can obtain the keys and credentials it needs. |
| Isolation and encryption | Encrypt backups and store them in isolated storage with separate backup permissions. Routine production identities must have no authority to alter or delete backups. Protect against accidental and malicious deletion. Validate key availability during recovery. |
| Monitoring and integrity | Verify backup integrity, monitor backup health and recovery windows, and send failure notifications to the responsible operators. Investigate missing or stale backups and gaps in point-in-time recovery coverage. |
| Restore readiness | Test restoration regularly, retain evidence, and maintain disaster recovery procedures and runbooks for full database recovery and controlled individual tenant recovery. |

Evaluate protected copies and retention locks as ways to meet the deletion-protection requirement. Select controls that also allow approved retention and privacy policies to be applied. [CISA backup and restoration guidance](https://www.cisa.gov/sites/default/files/2025-03/StopRansomware-Guide%20508.pdf)

## Authorized recovery workflows

Every restore requires explicit authorization, validation, and an isolated recovery workflow. The runbook should identify the incident owner, approving authority, selected recovery point, affected scope, prerequisites, validation, return-to-service decision, and follow-up. Record the request, approvals, actions, verification, and outcome in the administrative audit trail. [Backup & Recovery Center](PLATFORM_ADMINISTRATION.md#backup--recovery-center)

| Scope | Requirements and proposed recovery approach |
| --- | --- |
| Full database recovery | Recover the full database to an approved point. In an isolated environment, verify database integrity, tenant boundaries, required documents and configuration, and critical functionality before approving return to service. Define how to reconcile or resume scheduled work and external integrations. |
| Controlled individual tenant recovery | Recover a company's eligible data without rewinding the live shared database or other tenants. A candidate approach restores into an isolated recovery environment, identifies and validates records and document versions for the authorized tenant, and reconciles dependencies, newer changes, and conflicts before an approved import. Revalidate current company permissions and applicable deletion and retention policies before restored data becomes visible. |

PostgreSQL remains the planned database. Physical PostgreSQL point-in-time recovery restores the database cluster as a whole. A tenant-specific recovery needs a separately validated, tenant-scoped workflow. [PostgreSQL continuous archiving and recovery](https://www.postgresql.org/docs/current/continuous-archiving.html)

## Provisional production objectives

The owner accepted the following as provisional engineering targets. Final approval requires validation of infrastructure, cost, feasibility, security, and privacy. Any contractual commitments require separate approval.

| Objective or policy | Provisional target |
| --- | --- |
| Recovery Point Objective (RPO) | Recover to a point no more than 5 minutes before the disruption. |
| Recovery Time Objective (RTO) | 2 hours or less for restoring critical functionality |
| Daily backup retention | 30 days |
| Weekly backup retention | 12 weeks |
| Monthly backup retention | Up to 12 months |
| Restore testing | At least monthly |

Define which workflows and data are covered, how the objectives will be measured, and the continuous point-in-time recovery window. Confirm that database, document, and configuration recovery can be coordinated. Evaluate infrastructure cost, expected data volume, retention obligations, GDPR requirements, and feasibility before final approval. [NIST RPO definition](https://csrc.nist.gov/glossary/term/recovery_point_objective) · [NIST RTO definition](https://csrc.nist.gov/glossary/term/recovery_time_objective)

## Safe deletion and recovery

- Define module-specific retention, correction, and deletion policies. Use soft deletion for eligible business records. Record deleted status, deletion timestamp, deleting actor, and a reason where appropriate. Financial, legal, privacy-sensitive, and authentication records require their own policies and eligibility review.
- Plan a permission-controlled **Recycle Bin** and restoration flow. Use a provisional **90-day recovery window** for eligible business records, subject to retention and module policy validation. This window concerns record recovery in the application. Backup retention is a separate policy.
- Before restoration, verify tenant scope, actor authorization, record dependencies, current business state, and applicable retention or deletion restrictions. Record the restore action in business history. Handle conflicts explicitly, including missing dependencies and newer changes.
- Provide previews and confirmations for bulk deletion and restoration. Show scope and expected effects before confirmation, check current authorization and eligibility at execution, and report the outcome.
- Restrict permanent deletion to an authorized, audited workflow that follows approved retention, applicable holds, and privacy obligations. During disaster recovery, identify applicable erasures or restrictions and reapply them where required before releasing restored data.

## Privacy and readiness before customer data

AI conversation retention, memory retention, and business audit retention are separate policy concerns. The future service must scope knowledge by tenant and user, minimize retrieval, apply correction or removal to derived stores, and align retention with backups and restore procedures. Verify applicable AI protections and approved provider processing before exposing real customer information. The M02.7 preview uses only transient synthetic-session state. [AI memory integrity](AI_MEMORY_AND_LEARNING.md#proposed-metadata-and-integrity-boundary) · [AI data protection](AI_GOVERNANCE_AND_SECURITY.md#provider-independent-security)

Review GDPR purpose and storage limitations, authorized access, data location, retention, recovery handling, and any obligations to honor erasure or restriction. Set separate approved policies for backups, operational records, and audit records. Validate the ability to restore data and the effectiveness of the safeguards with representative exercises. [GDPR text](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng)

Before accepting any real customer data, including pilot data, verify all four conditions.

1. Production backups are operational.
2. Recovery procedures have been tested successfully.
3. Critical audit logging is operational.
4. Production access controls are verified.

M13 includes broader disaster recovery and tenant recovery exercises. These pre-customer checks apply whenever onboarding begins. [Roadmap](ROADMAP.md#data-protection-and-audit-delivery)

## Open decisions and risks

- Define the critical service scope, recovery test cases, and measurement points for RPO and RTO. Document whether dependencies such as object storage can meet the same objectives.
- Choose backup infrastructure, isolation, credential and key ownership, data location, alerts, and restore authorization after cost, security, and privacy review.
- Approve backup retention, the point-in-time recovery window, and module-specific recovery and purge schedules. Decide how to honor restrictions after a rollback without exposing recovered personal data.
- Validate selective tenant recovery at realistic volume, including shared dependencies, object versions, audit continuity, and protection for other tenants and newer records.
