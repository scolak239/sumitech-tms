# M02 final quality assurance

## Scope and baseline

M02.8 verifies the owner-approved application shell, design system, Command Center, synthetic operational Dashboard, personalization, and Assistant. The approved starting point was `0e3fa16f613763fe49ad425dc1f6f727cc89b6a5` on local and live GitHub `main`. After the owner reopened the development environment, the complete QA working tree, both corrections, both focused tests and both reports were present. This report covers synthetic fixtures and local application behavior. The automated verification environment was Windows, Node.js 24, npm 11, Next.js Webpack with the WASM fallback, and Chromium through headless DevTools Protocol. The live development preview is `http://localhost:3000/workspace`.

The approved visual direction and centralized registry remain the basis for shell interactions. Release decisions, production authorization, real-data readiness, and implementation of M03 require separate owner approval. [Roadmap](ROADMAP.md#m02-work-breakdown) · [M03 readiness](M03_READINESS.md)

## Coverage

| Area | Verification and scope |
| --- | --- |
| Design system | Inspected shared buttons, form controls, switches, dialogs, alert dialogs, dropdowns, tabs, feedback, tooltips, badges, tables, toast configuration, icon treatment, and common focus styling. Sampled runtime color pairs, themes, density and reduced motion. The development-only Showcase is the UI fixture for components without consumer flows in M02. |
| Navigation and search | Reviewed the single typed registry and its use by sidebar, breadcrumbs, Quick Create, Dashboard links, Favorites, Command Center and Assistant. Existing tests cover exact and partial queries, synonyms, typo tolerance, capability filtering and relevance. Browser coverage includes shortcuts, focus, history, destination previews, Favorites, and recovery. |
| Dashboard and operations | The 24 existing regressions cover lifecycle mapping, assignment and departures, actor and recording date, reporting boundaries, active backlog versus period outcomes, finance, availability, ETA, and independent alerts. Browser coverage adds period selection, widget content and guarded column/layout actions. |
| ETA, equipment and Split Order | Exact appointments have zero tolerance in the demo. Estimate chronology, actual arrival, unknown and stale values, and elapsed duration are verified in the Dashboard suite. Manual ETA remains independent of GPS and alert thresholds. Future road distance, observation time, speed, delays, stop management, trailer state, in-context customer creation, automatic customer numbering, multiple splits, inherited BOL/pieces/weight, and Partial and Final POD remain documented. No business actions are introduced by this QA. |
| Personalization | Scoped preference tests cover invalid, missing, oversized, duplicate and deprecated values, new eligible IDs, storage denial, scope switching, reset independence, landing resolution and stale history. Browser checks exercise current presentation and demonstrate that favorites, history and defaults cannot authorize a destination. |
| Assistant | The 16 existing regressions cover scoped sessions and limits, invalid input, IME handling, page matching, capability checks, blocked-popup fallback and opener safety. Browser QA exercises the actual panel, composer, new tabs and their context, original chat preservation, history, mobile behavior and four demo access states. |
| Business and governance documentation | Reviewed the project documentation, including the approved lifecycle and ETA rules, customer and platform boundaries, data protection, funding, and the future AI requirements. The preview has deterministic navigation and in-memory session history. Natural follow-ups, company/personal/conversation memory, workflow and continuous learning, controlled improvement, proactive assistance, and live actions remain future requirements subject to policy, validation, confirmation and auditing. |

## Confirmed findings and resolutions

| ID, severity and area | Reproduction, expected and actual behavior | Resolution and evidence |
| --- | --- | --- |
| M02.8-01 · Low · Appearance startup | In an isolated browser profile, store an unsupported value in `sumitech-theme`, emulate a dark system theme, and reload. Expected System to follow dark. The baseline set `data-theme` to the stored invalid value and used the light CSS fallback. | **Fixed.** The existing appearance bootstrap removes unsupported theme values before the provider reads them. Valid light, dark and system choices and denied storage retain their established behavior. The bootstrap test covers all supported options, missing and malformed values, and blocked reads. |
| M02.8-02 · Low · Shared control sizing | Set Compact density, use a narrow viewport and open the Assistant. The Send control declared 44 CSS px minimums. The baseline kept both the semantic compact size utilities and the explicit size utilities because the class merger did not recognize the custom spacing names. The compact token won in the cascade, and the control fell below its intended 44 CSS px size. | **Fixed.** Register `control` and `row` as spacing tokens in the shared class merge. Explicit size utilities supersede defaults in the same variant and leave responsive size overrides in effect. The focused regression covers both directions of precedence and responsive variants. |
| M02.8-03 · Informational · Synthetic route presentation | Switch to Demo Logistics and request the Invoices URL directly. The hydrated workspace shows recovery and omits the page from eligible suggestions, favorites and results. The route and its static document title are present in the synthetic build, whose server lacks an authenticated company context. | **Expected M02 boundary.** Require trusted server policy to filter protected HTML, React Server Component payloads, document metadata and APIs before real data. Reproduce in the M03 authorization matrix with synthetic tenants. [Readiness assessment](M03_READINESS.md#reusable-frontend-and-migration-boundaries) |
| M02.8-04 · Informational · Development tooling | Open the mobile Assistant in development. The Next.js developer indicator can partly overlap the composer corner. The application preview uses the same composer controls in production without that framework indicator. | **Development-only.** Review the representative production screenshots and leave developer tooling configuration intact. |
| M02.8-05 · Informational · Accessibility evidence | Automated Chrome accessibility inspection can verify names, roles, states and focus. Manual review was required for the selected screen-reader workflows. | **Closed for M02.** The owner reported passing all seven manual review areas. This scope does not establish full WCAG 2.2 AA conformance. [Owner accessibility verification](#accessibility-owner-verification) |

No confirmed Critical or High defects were identified in the synthetic M02 scope. No business calculation, route, dependency version, authorization architecture or accepted visual theme changed. The source review found no basis for a broader rewrite. Revisit large-data Dashboard projections, table pagination and authorized search when real operational services ship. Revisit long conversation rendering, retrieval and retention when M11 adds persistent conversations.

## Local production performance

The December 9 QA run measured one cold Dashboard visit and one ordinary warm reload in fresh Chrome 158.0.8127.89 on Windows at 1366 × 768. The browser connected to the isolated Webpack production build on localhost with synthetic data, default presentation, and no CPU or network throttling. “Cold” means a cleared browser cache and fresh profile. The production server process was already running. Browser navigation and resource timing and PerformanceObserver supplied the values below. The closure review preserved these measurements.

| Metric | Cold | Warm |
| --- | ---: | ---: |
| DOM content loaded | 131.1 ms | 34.4 ms |
| Load event completed | 279.2 ms | 98.7 ms |
| First contentful paint | 156 ms | 72 ms |
| Observed largest contentful paint | 492 ms | 220 ms |
| JavaScript resource transfer | 230,128 bytes | 0 bytes |
| Decoded JavaScript, 13 resources | 738,013 bytes | 738,013 bytes |
| Observed layout shift without recent input | 0.0189 | 0.0189 |
| Observed main-thread tasks over 50 ms | 2, longest 73 ms | 0 |

Quick Create to the Create Order preview took 245 ms from invoking the control to observing the destination heading, including the automation round trips. Largest decoded scripts were 244,493, 204,653 and 68,340 bytes. These are local samples, not field performance, percentiles, a production SLA, or a full Web Vitals audit. JavaScript transfer includes browser Resource Timing transfer sizes. A warm transfer of zero indicates a cached result in this run. Real data, network latency, larger displays, slower devices and extended sessions need representative M03–M13 measurements.

## Verification results and visual evidence

The December 12 closure run repeated all 72 tests, ESLint, strict TypeScript, the isolated Webpack build, the npm audit including development dependencies, and the repository checks. It independently verified the production routes, Showcase isolation, all 88 browser assertions and Assistant flows, as well as fresh development browser operation. Two development automation attempts timed out while waiting for an Assistant acknowledgment after opening a tab. An instrumented rerun confirmed the reply and existing chat both before and after inspecting that tab and completed the remaining checks. The production matrix and owner review also passed. The timeout cause is unconfirmed.

| Check | Result |
| --- | --- |
| Automated regression suites | 72 passed. The 70 existing cases were preserved. Dashboard 24, Command Center 17, personalization 15 including two M02.8 regressions, and Assistant 16. |
| ESLint and strict TypeScript | Passed. ESLint ran with zero warnings. Type generation and strict TypeScript ran in a source-identical validation copy with isolated generated route types. |
| Webpack production build | Passed with the Windows WASM fallback. The validation copy reused the existing dependency tree and root lockfile. No duplicate route declaration or multiple-lockfile warning recurred. |
| Dependency audit | The npm audit included development dependencies and reported zero known vulnerabilities at verification time. The lockfile and dependency versions are unchanged. |
| Credentials, whitespace and documentation | Repository credential-pattern scan, Git whitespace checks, local Markdown links and headings, and the 14-milestone sequence were checked. No credentials were found in the scanned repository files. Existing future decisions remain in their approved phases. |
| Production routes | All 24 registered workspace destinations returned HTTP 200. An unknown workspace route returned 404. The Showcase returned 200 in development and 404 for production HTML and React Server Component requests. |
| Runtime | Chrome verified fresh development and production loads, ordinary and cache-bypassing reloads, shell and Assistant interactions, and production routes. The production browser matrix passed 88 assertions, including all ten new-tab requests. Development also passed the Showcase feedback scenarios, blocked-storage fallback, and company changes with Preferences and the Command Center open. The observed runs reported no browser console errors, warnings, hydration errors or script load failures. Historical ChunkLoadError and React script-rendering warnings did not recur. Their original causes remain unconfirmed. |
| Accessibility | Chrome's accessibility tree exposed the sampled landmarks, headings, table and column headers, labeled fields, status regions, modal, Command Center combobox and Assistant log. Keyboard checks covered skip-link focus, Tab containment in the mobile drawer, Escape focus restoration, Ctrl+K and Cmd+K, and destination focus. Twenty-one sampled semantic color pairs per theme met the chosen text or control thresholds. The lowest sampled ratios were 4.97:1 in light and 4.65:1 in dark. The owner separately reported passing the manual accessibility review. |
| Responsive rendering | Tested at 320 × 740, 390 × 844, 768 × 900, 1366 × 768, 1920 × 1080 and 2560 × 1440. The sample layouts stayed within the viewport and table scrolling remained internal. The Assistant Send target measured 44 × 44 CSS px at the three narrow widths in Compact density. Browser pinch zoom was emulated at 200%. The final evidence does not cover widths below 320 CSS px, unusually short mobile viewports, physical soft keyboards or native browser menu zoom. |

The 14 production screenshots are in the ignored workspace directory `.cache/m028-review`. They cover the light and dark desktop Dashboard, Compact density, collapsed sidebar, Command Center, Favorites, Personal Preferences, Dashboard customization, the standard and expanded Assistant, the restricted Freight workspace, mobile navigation, mobile Dashboard and mobile Assistant. The captured datasets are synthetic.

## Security and operational readiness

- The local application uses synthetic fixtures and a switchable browser demo context. The app can filter presentation, including Favorites, counts, Dashboard financial and equipment information, Quick Create, and Assistant. A user controls the browser and can choose another synthetic context. Bundled registry descriptions, route metadata and fixture code are part of the preview delivery. Treat these as synthetic, public-to-the-client content and use trusted server policy to prevent disclosure of protected routes, payloads, counts and metadata in M03 and later modules.
- Assistant input renders as text. Replies use known registry references and revalidate the destination. The receiving tab checks the demo selector, and navigation avoids an opener. Prompt text stays in memory. The app has no provider integration, production credentials, tenant database, authenticated production session, or production mutation path.
- Production policies still require server-side identity, request, resource and field authorization, tenant membership and session checks, least privilege, provider data controls, purpose-bound conversation oversight, retention, privacy, audit, and separation of customer and platform administration. Approved backup and recovery targets require infrastructure validation, including isolated encrypted backups, point-in-time recovery, full and scoped restoration, testing, actual-actor and support records, and reliable audit of critical changes.
- Keep the approved real-customer-data gate. Operational backups, validated recovery, critical audit logging and verified production access controls must exist before introducing any real customer data. [Data protection](DATA_PROTECTION.md#privacy-and-readiness-before-customer-data) · [Audit trail](AUDIT_TRAIL.md) · [Assistant governance](AI_GOVERNANCE_AND_SECURITY.md)

## Functional owner verification

On December 12, 2026, the owner reported passing all 12 checks after reopening the development environment.

1. Dashboard loaded correctly.
2. The sidebar expanded and collapsed.
3. Ctrl+K opened Command Center.
4. Favorites worked.
5. Light and Dark themes worked.
6. Comfortable and Compact densities worked.
7. Dashboard customization worked.
8. Column customization worked.
9. The AI Assistant opened correctly.
10. Enter submitted a message and Shift+Enter inserted a newline.
11. Open Invoices opened a new browser tab automatically.
12. Switching to Demo Freight disabled Assistant access.

## Accessibility owner verification

On December 12, 2026, the owner reported passing all seven manual review areas. The review instructions specified Windows Narrator. The owner supplied results by area. Specific browser and screen-reader versions and exact spoken output were not supplied. These results are owner-reported manual evidence. The project targets WCAG 2.2 AA, and this scoped review does not establish full conformance. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

1. Sidebar navigation announcements.
2. Command Center search and result announcements.
3. Dashboard cards, values and table headings.
4. Preferences labels and selected values.
5. Customize Dashboard dialog and controls.
6. Assistant composer, controls and conversation responses.
7. Focus restoration after closing applicable interfaces.

### Reference procedures for future verification

These are reproducible test procedures and expected behaviors. The owner results above record the scope the owner confirmed.

| Scenario | Owner steps and expected result |
| --- | --- |
| Landmarks and navigation | Press Tab from the page start. Hear “Skip to content, link,” activate it, and verify focus moves to main. Navigate by landmark and heading to Workspace navigation and Dashboard. Expand and collapse Operations. Hear its expanded state and the current page marker. At a narrow width, open the navigation drawer and verify its name, contained focus, and return to the opener on Escape. |
| Command Center | Press Ctrl+K in a supported browse/focus mode, or Tab to its button and activate it. Hear the Global Command Center dialog and “Search workspace commands” combobox. Type `drvier`, hear the result count and Drivers option as you move with Arrow keys. Enter moves to the destination main landmark. Reopen, type `xyz123`, hear the no-results status, and press Escape to verify restored trigger focus. |
| Dashboard and Transport Orders | Move to the Dashboard heading and Reporting period selector. Change Today to This Week and hear the reporting-date update. Navigate into the Dashboard transport orders table and verify Order ID and other column headers are announced when moving between cells. Read an ETA and an alert, including the text status. Verify “Pickup” and “Delivery” can be distinguished without color. |
| Preferences and dialogs | Open Profile → Preferences. Hear the dialog name and labels for Theme, Density, landing page, default reporting period and switches. Move a Favorite and clear recent pages, listening for confirmation. Open Customize Dashboard, change a widget, use Cancel and reopen to verify the value was preserved. Check keyboard focus stays in the modal until closed. |
| Assistant composer and transcript | Open the SumiTech AI Assistant. Hear the dialog name, preview disclosure and message field. Type a multiline message with Shift+Enter and submit with Enter. Verify focus stays in the field and the transcript exposes the new message and response in order. Review history, reopen, and check close focus returns to the trigger. At a narrow width, check the modal contains focus. |
| Assistant navigation | Submit “Open All Orders.” Confirm the response indicates a new tab and the original chat remains available. Verify the destination title and Demo Transport context in the new tab. If browser popup policy blocks it, verify focus can reach the “Open All Orders in a new tab” link and its purpose is announced. Submit “Open Orders” and a business mutation request, and verify the corresponding clarification or preview limitation is announced. |

For broader future coverage, include native Chrome or Edge menu zoom at 200% and 400% and physical mobile input. Verify readable content and table scroll containment. Record browser and assistive-technology versions and any observed differences.

## Milestone exit decision

- The owner approved the synthetic application foundation after passing all 12 functional checks and seven manual accessibility areas.
- The final verification covers the two QA corrections and the approved application behavior. No confirmed Critical or High defects remain unresolved within M02.
- M02.8 and M02 are complete. The owner authorized synchronization. M03 implementation has not started. Production authorization and operational data protection retain their separate acceptance gates. [M03 readiness](M03_READINESS.md)
