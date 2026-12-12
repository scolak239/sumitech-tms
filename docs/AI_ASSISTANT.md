# SumiTech AI Assistant

## Confirmed product direction

The assistant should become an operational tool throughout the TMS. Users describe their needs in ordinary language. The product will adapt to authorized company procedures, individual preferences, corrections, feedback, and verified outcomes. Company and personal knowledge are scoped separately within one shared product. Proactive assistance, preparation, and execution depend on trusted application services and explicit governance. [Memory and learning](AI_MEMORY_AND_LEARNING.md) · [Governance](AI_GOVERNANCE_AND_SECURITY.md)

## M02.7 preview

The owner approved the M02.7 implementation and final interaction refinements on December 9, 2026. Use the **SumiTech AI Assistant** icon in the workspace header. The desktop panel docks on the right, with expand and restore controls and continued use of the uncovered workspace. On narrow screens the assistant is a full-screen modal. The composer accepts free-form plain text and shows a clearly labeled local reply. **Enter** or **Send** submits, and **Shift+Enter** inserts a newline. IME composition stays in the input. A successful submission clears the input, returns focus to the composer, and follows the newest exchange when the reader is already near the bottom. **New Chat** and session history let users switch conversations. Closing the panel preserves the active conversation for the workspace session. Reloading clears it. [Final verification](DEVELOPMENT_LOG.md#december-9-2026--m027-final-owner-approval)

The preview accepts 2,000 characters per message and keeps up to five chats with twelve exchanges each per scope. The session keeps at most eight recently used tenant and user scopes in memory. Long messages wrap and the transcript scrolls independently. Text stays in React state and is rendered as text. Conversations and drafts are absent from browser storage, the URL, and network requests. There are no prompt cards, model calls, record searches, business mutations, streaming simulations, or live learning. Attachment and voice support are future design topics.

| Synthetic context | AI entitlement and access |
| --- | --- |
| Demo Transport | Entitled, enabled, and allowed for the demo user. |
| Demo Logistics | Entitled with AI turned off at company level. |
| Demo Transport · Limited AI | Alternate demo user access for the same company and synthetic dataset. The company is entitled and enabled while the user is ineligible. |
| Demo Freight | Basic example with no AI entitlement. |

These settings are browser-level demonstrations. Ineligible users receive no assistant trigger or conversation surfaces. Changing workspace or demo user closes the open view and discards its draft. Returning to the original eligible scope lets the user reopen their retained chats. This preview uses existing application entitlements and permissions for any proposed destination. [Navigation](NAVIGATION.md#future-sumitech-ai-assistant)

## Navigation and provider boundary

A lightweight preview provider accepts the current synthetic company, demo user scope, and one message. It uses the Command Center's eligible registry destinations, names, and synonyms to resolve clear page requests. The Assistant asks for one page when it recognizes multiple eligible destinations. Restricted destinations, record requests, and business mutations receive a generic preview limitation. **Open Create Order** opens the registered preview page.

A unique eligible destination opens in one new tab during submission after a fresh access check. The original page, panel, and chat stay open. History and reopening the panel only display prior messages. The destination tab has no opener and independently checks the registered route, company, user, and capabilities. The URL fragment contains only the synthetic workspace selector, which supplies the corresponding demo context locally without changing the original tab's workspace preference. If the browser blocks the tab, the reply says so and offers an accessible new-tab link with a fresh access check. Future asynchronous AI responses may arrive after browser activation expires and must provide a browser-compatible way to open the result. [Architecture](ARCHITECTURE.md#m027-assistant-preview)

## Future authorized context and workflows

In M11, the assistant should understand natural follow-ups using relevant earlier messages, authorized company knowledge, and operational context such as the active page, workflow, and selected records. Clear, authorized, low-risk requests should execute without redundant confirmation or extra interaction. Retrieve the minimum authorized context for the request and verify current access at retrieval and execution. Follow configured autonomy limits, mandatory confirmations, audit, and existing security and privacy controls. [Governance](AI_GOVERNANCE_AND_SECURITY.md#business-action-integrity)

Planned workflows include navigation and product help, order search and lifecycle guidance, manual ETA preparation and updates, operational alerts, equipment and driver availability, dispatch planning, Split Order and relay operations, trailer handovers, Partial and Final POD, customer and partner workflows, orders prepared from documents, bulk order preparation, customer communication, financial analysis, maintenance, compliance, authorized audit analysis, and reporting. Every executable action uses its existing validated business service. Preserve established billing, cargo, document, trailer, lifecycle, authorization, and audit rules. [Action integrity](AI_GOVERNANCE_AND_SECURITY.md#business-action-integrity)

## Delivery dependencies

| Phase | Responsibility |
| --- | --- |
| M02.7 | Local conversational preview, synthetic access and isolation, provider boundary, and requirements. |
| M03 | Authentication, tenant isolation, independent server authorization, entitlement, company and user configuration, and governance permission foundations. |
| M04–M10 | Authorized business services, operational data and validations, auditable actions, and relevant integrations. |
| M11 | Provider evaluation, orchestration, authorized persistent conversations and memory, learning and evaluation, proactive assistance, governance interfaces, budget monitoring, automation, and AI-specific production validation. |
| M12 | Approved assistance in the mobile application. |
| M13 | Expanded testing for injection, isolation, memory, authorization, data leakage, action integrity, performance, and reliability. |

Applicable production protections must be verified before exposing real customer information to AI functionality. Provider choice, persistent storage, consent and retention designs, and detailed production policies remain open. The owner reported passing the M02.8 manual review of the Assistant composer, controls and responses. [Owner accessibility verification](M02_QA_REPORT.md#accessibility-owner-verification)
