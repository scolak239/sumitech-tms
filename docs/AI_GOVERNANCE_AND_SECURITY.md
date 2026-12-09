# AI governance and security

## Confirmed entitlement and access requirements

Basic excludes the AI Assistant. Designated higher-tier packages may include it. Platform Administration must configure assistant, memory, analysis, action, automation, optional advanced capabilities, usage limits, and cost budgets within verified entitlements. Package names and prices remain open. Tenant isolation, access controls, privacy, and appropriate governance are mandatory for every AI-enabled subscription.

Evaluate platform safety and availability, commercial entitlements, company enablement, user access, effective business permissions, and applicable workflow rules independently. Company settings may narrow available capabilities. Per-user access, autonomy, and action category limits can narrow company settings further. Ordinary business permissions govern sensitive data and actions. Production controls require server enforcement. [Platform administration](PLATFORM_ADMINISTRATION.md)

Future company settings include enabled status, autonomy ceilings, allowed AI capabilities and action categories, company and personal memory policy, learning, proactive assistance, confirmation rules, approved autonomous workflows, retention, authorized oversight, user access, usage limits, and budgets. Disabling AI blocks new requests and future automated execution. Invalidate or quarantine queued work, cancel active work where safe, and reconcile in-flight work with the owning service. Retain or remove prior conversations and memory under explicit retention and deletion policies. Granular per-user changes need scoped administrative authority and revocation enforcement.

## Proposed autonomy ceilings

| Level | Maximum behavior |
| --- | --- |
| 1 · Assistant | Questions, guidance, and navigation. |
| 2 · Analyst | Authorized read-only analysis, summaries, and problem identification. |
| 3 · Copilot | Drafts, extraction, proposed changes, and workflow preparation. |
| 4 · Agent | Execute supported authorized actions with mandatory confirmation where applicable. |
| 5 · Automation | Execute explicitly approved workflows within defined parameters and limits. |

Agree the permitted capabilities and company maximum during onboarding. A user's ceiling may be lower. The effective ceiling cannot exceed platform restrictions, entitlements, company policy, user permissions, or business rules. Each action needs its own permission, validations, and mandatory confirmations. M03 and M11 will refine production policies.

## Conversation governance

Future tenant-scoped conversation review requires authentication and a dedicated permission. Owner role alone grants no review permission. Require a defined legitimate purpose such as security or operational investigation, compliance, incorrect action investigation, or authorized support. Require a documented reason where appropriate. Apply privacy and retention policy, minimize content, and audit who accessed it, when, the applicable scope, and the reason. Keep company conversations distinct from private personal information and other tenant content. Employees must receive transparent information on retention and oversight. Production conversation oversight requires GDPR, employment privacy, and legal review.

A future **Company AI Activity Center** can surface enabled users, usage, budgets, action history and outcomes, pending confirmations, blocked requests, security events, memory proposals, approved company rules, and failed workflows. Show summary metadata first. Conversation content requires purpose-bound authorization. Company governance and internal SumiTech Platform Administration have separate access. Exceptional support access follows the existing approved controlled support process. [Platform support requirements](PLATFORM_ADMINISTRATION.md#controlled-support-access)

## Provider-independent security

Separate the conversational interface and orchestration from authentication, tenant context, entitlements, company configuration, user authorization, context retrieval, memory validation, provider adapters, registered actions, structured inputs, outputs, confirmations, business services, audit, and usage and cost monitoring. Trusted services make security decisions independently of model output.

Verify tenant and user isolation, field-level disclosure, restricted metadata handling, provider egress control, and least privilege for all actions. Treat documents, emails, records, conversations, external data, and tool outputs as untrusted. Prevent direct and indirect prompt injection, memory poisoning and unauthorized knowledge modification through policy isolation, scoped retrieval, validation, provenance, explicit approval, and redacted outputs. Restrict execution to approved typed actions with fixed parameters and approved integrations. The assistant receives no unrestricted production database, SQL, shell, files, network, business action, or credential access. Check sensitive output and external communications before disclosure, dispatch, or execution.

Before any external provider is approved, evaluate processing terms, training use, retention controls, residency and transfers, subprocessors, security, model performance, reliability, cost, portability, and GDPR and contractual arrangements. Confidential customer information requires explicit authorization and approved processing terms. Cross-company knowledge use or training on company information requires a separate lawful and contractual basis. Use approved non-confidential, synthetic, or appropriately governed material for shared improvements. No provider or model has been selected for M02.7.

## Business action integrity

Execute clear, authorized, low-risk requests without redundant confirmation. Evaluate commercial entitlement, company AI configuration, user permissions, configured autonomy limits, business validation, mandatory confirmations, audit requirements, and security and privacy controls as applicable. The owner-approved M02.7 preview applies this interaction to eligible registry navigation. It rechecks access before opening and after arrival. Its public synthetic workspace selector establishes demo presentation, and production authorization remains the responsibility of trusted services.

Separate navigation, read-only analysis, drafts, operational mutations, high-impact actions, and pre-approved autonomous workflows. Before an applicable action, verify tenant scope, record state, parameters, effective permission, entitlement, company settings, autonomy, and business validations. Guard against duplicate and conflicting operations. Present the exact target and changes, require confirmation where mandated, bind it to those parameters, expire stale confirmations, and revalidate immediately before execution. Use the existing transactional service and report its actual result. High-impact examples include order cancellation, Bill To Customer overrides, rate changes, payments, destructive operations, external communication, bulk changes, and reassignments affecting active shipments. [Order and dispatch requirements](REQUIREMENTS.md)

## Audit, retention, and recovery

Audit action proposals, confirmations, execution outcomes, rejected and blocked requests, AI configuration or access changes, autonomy changes, significant memory changes, company knowledge approvals, automation, authorized conversation review, and security events. Record the tenant, actual requester, authorized actor, category, applicable resource and policy references, minimized proposed and confirmed changes, confirmation and execution times, outcome, AI-assisted designation, and correlation ID. Exclude hidden model reasoning, credentials, unnecessary prompt content, and unrestricted record copies.

Handle conversational retention separately from business audit retention. Apply authorized deletion, correction, export, backup, restore, and review controls to the relevant underlying data and derived stores. Preserve centralized audit reliability and recovery requirements. Review production AI security before real customer data is available. The preview has no production oversight interface, retention store, or audit writes. [Audit trail](AUDIT_TRAIL.md) · [Data protection](DATA_PROTECTION.md)
