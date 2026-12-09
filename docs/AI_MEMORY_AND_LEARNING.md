# AI memory and learning

## Confirmed memory requirements

Memory, adaptation, and controlled learning are product requirements. Each memory layer has a purpose and an access boundary.

| Layer | Content and scope |
| --- | --- |
| Shared system knowledge | Approved product guidance, transportation concepts, supported functionality, and non-confidential operational guidance. |
| Company memory | Tenant-scoped authorized procedures, customer requirements, company preferences, and validated workflow knowledge. |
| Personal memory | Tenant- and user-scoped preferences, communication style, working habits, and personal context. Sharing requires separate authorization. |
| Conversation memory | Relevant conversation and unfinished task context. Retained history follows tenant, user, privacy, oversight, and retention policies. |
| Workflow knowledge | Validated recurring process knowledge used to recommend, prepare, and support explicitly approved automation. |
| Continuous improvement knowledge | Appropriately governed feedback, corrections, evaluated outcomes, and validated improvements. |

Shared system knowledge excludes confidential knowledge from individual companies. Retrieval is limited to material relevant and authorized for the current task. Current authoritative records and approved company configuration take precedence over outdated memory. Permissions, entitlements, policy, business validations, and security controls govern every retrieval and use. [Assistant context](AI_ASSISTANT.md#future-authorized-context-and-workflows)

## Proposed metadata and integrity boundary

Plan stable identifiers, tenant and user scope, category, source, creation and last verification timestamps, confidence or validation state, approval state, applicable scope, sensitivity, retention policy, version history, and correction or removal state. Distinguish verified business facts, approved rules, personal preferences, observed patterns, unverified suggestions, and expired or conflicting knowledge. Use source provenance and a review path for stale or conflicting entries.

Authorized users can review and correct personal memory and request or perform permitted removal. Company knowledge has distinct owners, reviewers, and approvers. Authorized administrators need source and verification details, proposal review, explicit approval or rejection, invalidation of outdated information, and controls to disable applicable learning. Correction, deletion, and expiration affect future retrieval. Define propagation to derived knowledge, stored copies, indexes, caches, audit records, and backups under their respective retention and recovery requirements. A final storage engine and memory database remain open. [Data protection](DATA_PROTECTION.md) · [Audit trail](AUDIT_TRAIL.md)

## Continuous learning

1. Observe authorized context and operational outcomes for a defined purpose.
2. Identify patterns and evaluate their relevance and reliability.
3. Retain eligible low-risk preferences or prepare a knowledge proposal with its source.
4. Route significant company rules for validation and approval.
5. Apply valid knowledge within its authorized scope.
6. Evaluate subsequent outcomes and correct, invalidate, or improve knowledge.

Use explicit instructions, corrections, approved procedures, authorized outcomes, quality feedback, and recurring workflows as permitted inputs. Observations require validation before becoming company rules or automation policy. Minimize collected activity, apply privacy and access restrictions, and keep employee-facing policies transparent. [Governance](AI_GOVERNANCE_AND_SECURITY.md#conversation-governance)

| Improvement class | Control |
| --- | --- |
| Automatic low-risk adaptation | Governed preferences such as response format, communication style, frequently used eligible destinations, and working habits. Honor user controls, privacy, and retention. |
| Approved company learning | Significant rules such as billing requirements, relay locations, dispatch escalation, and document requirements need evidence and approval. |
| Controlled system improvement | Improvements to orchestration, retrieval, validation, model evaluation, and capabilities follow development, testing, security review, version control, and authorized deployment. |

Production source, deployments, permissions, autonomy ceilings, security controls, audit history, retention, private knowledge of other tenants, executable tool registration, and external providers stay outside autonomous modification. The assistant may surface opportunities for review through supported channels. [Security boundary](AI_GOVERNANCE_AND_SECURITY.md#provider-independent-security)

## Proactive assistance

Future assistance may surface upcoming stops, attention summaries, ETA updates, predicted delays, missing resources or documents, maintenance reminders, recurring tasks, and workflow improvement proposals. Findings must originate from current authorized data. Apply user and company settings, business state, effective permissions, notification preferences, permitted autonomy, and data minimization before presenting or acting on a finding.

The owner-approved M02.7 preview keeps conversations in memory for the current browser session and evaluates each request independently. M11 covers natural follow-ups grounded in relevant previous messages, authorized company knowledge, and operational context. Persistent memory, learning, evaluation, and proactive delivery require approved, scope-aware retrieval and retention controls. [Delivery dependencies](AI_ASSISTANT.md#delivery-dependencies)
