# UX principles

## Confirmed product philosophy

**Keep it simple. Make it powerful.**

SumiTech TMS is designed for transportation professionals who spend 8–10 hours per day in operational software. The interface should feel modern, elegant, and professional through clear typography, useful layout, and predictable behavior. Prioritize readable information, comfortable long-duration use, accessibility, responsive layouts, and fast interactions.

- Give common work a short path. Keep the primary action visible, use language that dispatchers and other users recognize, and target one or two navigation interactions wherever practical.
- Use consistent navigation, labels, keyboard behavior, and control patterns across modules. Show supplementary actions near the relevant record or view. Make first use understandable with minimal training.
- Use compact, readable tables for operational data. Keep identifiers, important statuses, and actionable exceptions easy to scan. Use familiar sorting and filtering patterns.
- Keep visuals restrained. Avoid excessive gradients, animation, oversized cards, decoration, aggressive colors, and unnecessary modal dialogs. Use motion and overlays when they help users orient themselves, act, or confirm a consequential choice.
- Show clear loading, empty, success, and error states. Preserve filters, sorting, pagination, and scroll position when users return to a list wherever practical.
- Use individual usability patterns from strong products as references and create an original SumiTech identity, assets, and implementation. The navigation proposal uses keyboard discovery and grouped results as reference patterns. [Navigation](NAVIGATION.md#pattern-references)

## Confirmed accessibility and internationalization

WCAG 2.2 Level AA is the design and verification target. English is the initial application language. Components must support localization from the outset. [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)

| Area | Requirement |
| --- | --- |
| Keyboard | Make interactive controls reachable and usable by keyboard in a logical order. Keep focus visible and unobscured. Restore focus when an overlay closes and ensure users can leave composite widgets and overlays. |
| Screen readers | Use semantic landmarks, headings, labels, and control states. Provide accessible names for icon controls and announce meaningful status, validation, and search updates. |
| Forms and validation | Use persistent labels and clear instructions. Associate errors with the affected fields, identify how to correct them, and preserve entered values when recovery is possible. |
| Visual accessibility | Use readable type, accessible foreground and background contrast, and a text label or identifiable icon with semantic color. Confirm controls and focus remain distinguishable across themes and interaction states. |
| Responsive layouts | Retain essential information and actions at narrow widths and when zoomed. Keep wide, genuinely two-dimensional tables in an identifiable scrollable region when needed. Make touch targets usable in both density options. |
| Motion | Respect reduced-motion preferences and preserve functional cues when transitions are reduced. |
| Localization | Separate user-facing strings from layout logic and test longer labels and expanded text. Support locale-aware dates, times, numbers, and currency. Present the relevant currency and time zone when ambiguity affects an operational decision. |

During implementation, verify representative tasks with keyboard-only use, a screen reader, zoom and narrow layouts, both color themes, both densities, and reduced motion. Review lookup and navigation responsiveness with representative synthetic content. See the [design system](DESIGN_SYSTEM.md) and [M02 work breakdown](ROADMAP.md#m02-work-breakdown).

## Proposed productivity and personalization scope

| Capability | Proposed for M02 | Later implementation |
| --- | --- | --- |
| Favorites and pinned pages | Pin available shell destinations. Provide easy access from navigation. | Add permissions-aware favorites for records and synchronize user preferences when account support is available. |
| Recent activity | Show recently visited available pages. | Connect recently viewed records to their business modules with user and tenant scoping. |
| Quick Create and contextual actions | Define a shared menu and contextual action patterns. Surface only available shell actions in the working interface. Use clearly marked synthetic demonstrations where needed to review the design. | Register real create and record actions as modules ship and enforce their authorization. |
| Keyboard shortcuts and search | Apply shared keyboard conventions to the shell and Global Command Center. | Extend registered page and action shortcuts as modules add workflows. |
| Side panels | Define accessible patterns for previews and editing during component design. | Implement record previews, editing, validation, and save behavior in the owning modules. |
| Table controls | Provide personal column visibility for the synthetic Dashboard order table. Keep its identifier visible and preserve semantic headers. | Implement saved filters, configurable columns, sorting, filtering, and state restoration with real module lists. |
| Theme, density, and preferences | Offer light, dark, and system theme options and compact and comfortable density. Keep workspace pins, entry defaults, and Dashboard presentation in browser-local preferences. | Evaluate account-level and cross-device preferences once identity and company context are available. |
| Feedback states | Use shared loading, empty, success, and error patterns for shell interactions and documented synthetic examples. | Apply states to module workflows and preserve filters, sorting, pagination, and scroll position on return where practical. |

The [navigation proposal](NAVIGATION.md) defines the staged Global Command Center and AI Assistant scope.

M02.6 uses a compact Favorites disclosure, context-aware Create menu, and explicit up/down controls with a Dashboard layout preview. Users can cancel unsaved layout changes and restore defaults. [Personalization](PERSONALIZATION.md)

## Confirmed history and recovery requirements

Show consistent History across critical business records. Authorized users should be able to understand the action, actor, time, and relevant change. Describe automated and assisted actions clearly. Keep company audit logs and platform security logs in their separately authorized views. [Audit trail](AUDIT_TRAIL.md)

Plan a permission-controlled Recycle Bin for eligible records. Confirm scope and likely effects before bulk operations, show whether a record can be restored, and explain denied or conflicting recovery steps without exposing unauthorized data. Keep restore and deletion flows consistent with current permissions and module-specific retention. [Safe deletion and recovery](DATA_PROTECTION.md#safe-deletion-and-recovery)

## Approved M02.2 UX direction

The owner approved the following starting direction. Exact visual refinements will be reviewed in rendered components.

| Area | Approved starting direction |
| --- | --- |
| Primary desktop personas | Company Owner, Operations Manager, and Dispatcher. Use these as design personas when prioritizing example tasks. Production roles and privileges follow the authorization design. |
| Appearance and density | Soft cool-neutral surfaces, muted blue primary accents, a system font stack, Lucide iconography, light, dark, and system themes, and comfortable default density. Start with 44 px comfortable and 36 px compact table rows. |
| Desktop and responsive review | Design the operational experience for desktop first. Verify responsive tablet and mobile layouts for the same key tasks. Candidate desktop review widths and heights are `1366x768`, `1920x1080`, and `2560x1440`. |
| Locale and presentation | Start with English and locale-ready formatting. Company-configurable currency and company and user time zone preferences remain proposals. Resolve precedence and the time zone displayed for operational timestamps during design review. |
| Persistence | Use browser-local presentation preferences during M02. Plan account-level preference persistence after authentication and company context are available. |
| Navigation wording | Use **Business Partners** as the parent of Customers, Partners, and Contacts. |

Dashboard widgets and navigation adapt to user responsibilities and effective access. Use labeled synthetic examples for M02 capability states. Prioritize a prominent order table, current backlog, period outcomes, ETA, alerts, upcoming stops, and resource availability for daily dispatch work. Label current snapshots separately from reporting-period metrics. Use explicit alert text alongside color and preserve visible action eligibility. [Operational dashboard](DASHBOARD.md) · [Dynamic customer navigation](NAVIGATION.md#dynamic-customer-navigation)

## Open UX questions and risks

The local assistant accepts free-form requests from eligible workspace pages. Preserve the current workspace alongside the desktop conversation and contain focus in the narrow-screen modal. Use Enter to send and Shift+Enter for a newline. Keep focus in the composer after sending and respect readers who have scrolled back. Open a clear, eligible page request in a new tab and present an accessible link if the browser blocks it. Clear, authorized, low-risk requests should avoid redundant interactions while honoring mandatory confirmations. [Assistant interface](AI_ASSISTANT.md#m027-preview)

| Question for owner review | Risk to validate |
| --- | --- |
| Which daily tasks of the three approved desktop personas should drive the first navigation and dashboard examples? | One default ordering may slow people whose work centers on a different module. |
| Which desktop and touch devices should define the density and layout review? | Compact data layouts can reduce readability and usable target sizes, especially with zoom or touch. |
| Which locale, time zone, and currency defaults should the first business modules use? | An ambiguous dispatch time or currency can cause an operational error. |
| Which presentation preferences should migrate from browser-local storage to account scope after sign-in? | Shared devices can expose history or preferences unless scope and retention are defined. |
| How should later action reviews surface the proposed changes, affected records, and confirmation requirements? | Use clear outcomes and authorized context when live services become available. |
