# Development log

## December 7, 2026 — M01 documentation foundation

### Setup verified locally

- The Git workspace is `C:\SumiTech\sumitech-tms`. At inspection, the workspace contained only Git metadata and the local `main` branch had no commits. Git reported the configured `origin/main` upstream as gone locally.
- The configured `origin` matched `scolak239/sumitech-tms`.

| Tool | Command | Observed version |
| --- | --- | --- |
| Git | `git --version` | 2.55.0 (Windows build 2.55.0.windows.3) |
| Node.js | `node --version` | 24.18.0 |
| npm | `npm.cmd --version` | 11.16.0 |
| Visual Studio Code | `code.cmd --version` | 1.148.0 |

The Visual Studio Code CLI returned its version and emitted a Crashpad access-denied diagnostic. The temporary diagnostic file was removed. The owner reported that PowerShell blocks `npm.ps1`. The documented workaround is to use `npm.cmd` and `npx.cmd` when needed while retaining the existing execution policy.

### Setup reported by the owner

- The private GitHub repository was created and cloned locally.
- A GitHub Kanban Project Board and the M01 milestone were created.

The local Git check verified the origin configuration. Repository visibility, the Project Board, and the remote milestone are recorded from the owner brief.

### Work completed

- Created the project overview, permanent AI development instructions, product vision, requirements, architecture, roadmap, security, development log, funding framework, and decision record.
- Recorded the product and budget constraints, proposed frontend and backend architecture, and outstanding product and design questions.

### Documentation verification

- Checked all ten Markdown files for UTF-8 decoding, headings, table structure, and whitespace. Checked 25 relative links and anchors and verified the M01 to M14 roadmap entries in order.
- Git status showed only the ten untracked documentation files on `main`. This stage had no application test suite.

### Next task for owner approval

Review the documentation and agree on the M02 application shell scope and acceptance criteria before authorizing any application setup.

## December 7, 2026 — M01 application foundation

### Work completed

- Initialized Next.js App Router in the existing repository root with React, strict TypeScript, Tailwind CSS, ESLint, npm, the `src/` directory, and the `@/*` import alias.
- Added the temporary development landing page, `package-lock.json`, Git ignore rules, and a credential-free `.env.example`. Created the requested local directories for shared components, features, libraries, types, and public assets.
- Recorded the owner's frontend and modular monolith approvals and the proposed backend decisions. M01 covers initialization and local verification. M02 covers the application shell, dashboard, navigation, UI design, and shadcn/ui installation.
- Restored the original `AGENTS.md` after the first dev launch appended framework-generated notes. Configured Next.js to keep agent documentation under project ownership and verified the restored file after restarting development mode.

### Verification

| Check | Result |
| --- | --- |
| npm installation and `npm.cmd ls --depth=0` | Installed the declared dependencies. The lockfile matches their stable versions. npm reported zero vulnerabilities. |
| `npm.cmd run lint` | Passed with zero warnings using ESLint 10 and the official Next.js and TypeScript rule sets. |
| `npm.cmd run typecheck` | Passed after generating route types. Strict mode and checking dependency declarations were verified. |
| `npm.cmd run build` | Passed and prerendered the home page. |
| `npm.cmd run dev` and HTTP checks | The home page and compiled Tailwind stylesheet returned HTTP 200 on localhost. The page contained all four requested labels. The test server was stopped afterward. |
| Repository inspection | Verified the directory structure, Markdown links, all 14 milestones, and all seven open product questions. Reviewed Git status and ignored files. |

The verified stack used Node.js 24.18.0, npm 11.16.0, Next.js 16.5.1, React 19.3.1, TypeScript 6.0.3, Tailwind CSS 4.3.5, and ESLint 10.16.0. Windows Application Control blocked native SWC in this workspace. The successful Next.js checks used Webpack and Next.js's official SWC WebAssembly fallback. See the [Windows compiler setup notes](../README.md#windows-compiler-fallback).

## December 7, 2026 — M01 final quality assurance

The owner reported successfully opening and visually verifying the development landing page at `http://localhost:3000`.

- Reviewed all ten project documents against the implementation. Verified 27 local links and anchors, all 14 roadmap milestones, and all seven open product questions. The decision record separates six confirmed decisions from three proposed backend decisions.
- Verified all 15 originally approved AI development rules and matched the recorded post-restoration `AGENTS.md` hash. The earlier 18-line removal comprised nine lines of generated Next.js agent guidance, seven lines of generated upgrade reminders, and two separating blank lines. The project configuration disables those two generators.
- Reviewed all application source and configuration files. Verified the three runtime and eleven development dependencies against the installed versions and lockfile, including registry provenance and integrity metadata for the resolved tarballs. The application uses strict TypeScript with declaration checking. The only configured experimental option is `agentUpgrade: false`.
- Reviewed the 21 initial-commit candidates for secrets, sensitive business data, and third-party source or assets. The credential-pattern scan had zero matches. `.env.example` contains comments only. Git ignore checks cover dependencies, generated builds and types, environment files, logs, coverage, caches, and temporary files.

| Check | Result |
| --- | --- |
| `npm.cmd run lint` | Exit 0 with zero warnings. |
| `npm.cmd run typecheck` | Exit 0 after route type generation. |
| `npm.cmd run build` | Exit 0. The root route was prerendered. |
| `npm.cmd audit --include=dev --json` | Exit 0 with zero known vulnerabilities across 232 dependency entries. The initial sandboxed registry request failed. The approved registry retry succeeded. |
| Git status, ignore, and whitespace checks | Passed. All 21 commit candidates were checked directly because the local branch has no commits or staged files. |

Webpack and the official SWC WebAssembly fallback supported the type and build checks when Windows Application Control blocked native SWC. The validation used the existing local installation.

**Local M01 acceptance passed. Ready for initial commit pending owner approval.** The current branch is `main` and the configured origin is `scolak239/sumitech-tms`. Git reports its upstream tracking ref as absent locally. The initial commit, push, and Git synchronization remain pending.

## December 7, 2026 — M01 completion and repository synchronization

- Created initial commit `04afcc7440a044da6ac1b130c21cbd82ce31f1be` with the 21 approved M01 files. The commit message was `feat: initialize SumiTech TMS project foundation`.
- Pushed the initial commit to `origin/main` and established upstream tracking for local `main`. Verified that GitHub and local Git reported the same commit hash and that the working tree was clean after the push. [SumiTech TMS repository](https://github.com/scolak239/sumitech-tms)
- Completed M01 acceptance on December 7, 2026. The approved documentation and AI development rules, Next.js foundation, temporary landing page, dependency lockfile, and repository hygiene were verified. The owner visually verified the page. ESLint, strict TypeScript checking, and the production build passed, and the npm audit reported zero known vulnerabilities at the time of review.
- Windows Application Control blocks the native SWC binary in this workspace. The verified development and build workflow uses Webpack and Next.js's official SWC WebAssembly fallback. [Windows compiler setup notes](../README.md#windows-compiler-fallback)
- The next milestone is **M02 - Application Shell & UI Design**.

## December 7, 2026 — M02.1 design philosophy and UX requirements

The project owner confirmed M01 was closed after GitHub synchronization. M02 is the current milestone.

- Documented **Keep it simple. Make it powerful.**, long-duration operational usability, WCAG 2.2 AA as a design target, and English-first localization requirements. Preserved the approved agent rules and added one reference for applying the permanent UX principles. [UX principles](UX_PRINCIPLES.md)
- Proposed visual tokens for both themes, comfortable and compact density, and shared interaction states. Recorded owner approval points for the palette, typography, defaults, and component examples. [Design system](DESIGN_SYSTEM.md)
- Documented the proposed sidebar, M02 local command discovery, later authorized record search, and the demonstration scope and future safeguards for the AI Assistant. Separated shell-level productivity proposals from work for later business modules. [Navigation](NAVIGATION.md)
- Updated the project overview, vision, requirements, architecture, decisions, and roadmap to record the confirmed design requirements, proposed choices, and all eight M02 stages. [M02 work breakdown](ROADMAP.md#m02-work-breakdown)

Verified Markdown structure, local links and anchors, Git whitespace, and preservation of the prior decisions, agent rules, and open product questions. Checked 48 candidate color contrast combinations across both themes. Rendered components will need accessibility review when implemented.

Changes are limited to documentation. M02.2 component implementation awaits owner approval of the visual direction and the first component examples.

## December 7, 2026 — M02.1A platform administration requirements

The owner reviewed M02.1 and approved documenting a centralized, privileged SumiTech Platform Admin area in the shared application codebase.

- Documented company and user management, multiple memberships, scoped administrative search, configurable commercial terms, permission boundaries, and controlled support access. Recorded the proposed entitlement precedence, internal role scopes, and open security and commercial decisions. [Platform administration requirements](PLATFORM_ADMINISTRATION.md)
- Added the M02.1A documentation extension and proposed the minimum Platform Admin foundation for M03. M02 keeps its customer-facing shell, local capability demonstrations, and candidate visual defaults. [Roadmap](ROADMAP.md#approved-m03-direction) · [UX direction](UX_PRINCIPLES.md#approved-m022-ux-direction)
- Verified preservation of existing M02.1 text, approved rules and decisions, and all 14 main milestones. Checked document structure, local links and anchors, and Git whitespace for tracked and untracked Markdown files.

M02.2 remains the next implementation approval point. The proposed access policy, M03 expansion, and candidate UX defaults are recorded for owner review.

## December 7, 2026 — M02.1B data protection, recovery, and audit trail

The owner accepted the M02.1A architectural direction for Platform Admin, centralized entitlements, the permission hierarchy and multi-company membership, controlled support sessions, configurable commercial management, and expanded M03 scope. Detailed permissions, entitlement precedence edge cases, commercial terms, retention, and production infrastructure remain for future implementation review. [Decision record](DECISIONS.md)

- Documented isolated environments and privileged access safeguards, automated backups, authorized full and tenant recovery, safe deletion, and the proposed engineering objectives and record recovery window. [Data protection](DATA_PROTECTION.md)
- Defined the centralized audit event architecture, business record history, company and platform access, audit reliability, and privacy safeguards. Planned a separately authorized Backup & Recovery Center. [Audit trail](AUDIT_TRAIL.md) · [Backup & Recovery Center](PLATFORM_ADMINISTRATION.md#backup--recovery-center)
- Added M02.1B as a documentation extension. Recorded M03 foundation work, M04–M12 module integration, and M13 exercises. The readiness checks apply before any real customer data is accepted. [Roadmap](ROADMAP.md#data-protection-and-audit-delivery)

M02.1B covers documentation. Production recovery objectives, retention schedules, and detailed implementation policies require future approval.

## December 7, 2026 — Final M02.1 documentation approval

- The owner approved M02.1, M02.1A, and M02.1B as completed documentation stages. The approved requirements cover the shared multi-tenant codebase, centralized Platform Admin, multi-company membership, entitlements and permission hierarchy, controlled support, commercial administration, and dynamic permission-aware navigation. [Decision record](DECISIONS.md)
- The owner confirmed automated backups, disaster recovery, isolated environments, least-privilege production access, safe deletion and restoration, centralized audit events, record history, company and platform audit logs, and the pre-customer-data readiness checks. Recovery objectives and retention periods were accepted as provisional engineering targets subject to infrastructure, cost, feasibility, security, and privacy validation. [Data protection](DATA_PROTECTION.md#provisional-production-objectives) · [Audit trail](AUDIT_TRAIL.md)
- The owner approved the M02.2 starting direction, including a desktop-first operational experience, responsive layouts, the Business Partners label, browser-local presentation preferences, and the visual direction and density defaults. Exact visual refinements are for rendered review. [Approved UX direction](UX_PRINCIPLES.md#approved-m022-ux-direction) · [Design system](DESIGN_SYSTEM.md#approved-visual-direction-and-candidate-tokens)

Final review covered all 16 Markdown documents, 143 local links and anchors, all 14 main milestones, decision statuses, and the 15-file documentation commit inventory. Git whitespace and credential-pattern checks passed.

M02 remains the current milestone. M02.2 is ready for separate implementation authorization. The owner authorized synchronization of the documentation baseline. [M02 work breakdown](ROADMAP.md#m02-work-breakdown)

## December 8, 2026 — M02.2 design system and UI components

- Added semantic light and dark tokens, shared UI primitives, and a development-only showcase with synthetic transport orders. Theme and density persist in the browser. Comfortable and compact desktop rows measure 44 px and 36 px. The M01 landing page links to the showcase in development. [Design system](DESIGN_SYSTEM.md#m022-implementation)
- The owner reviewed the desktop light and dark screenshots and accepted the rendered palette, typography, table density, status indicators, button styles, and minimal appearance as the design foundation. [Decision record](DECISIONS.md#confirmed-on-december-8-2026)
- Documented the Manage Orders navigation, proposed lifecycle, resource assignment and dispatch, audit events, dashboard summaries and resource fields, and configurable order tables. Implementation follows the assigned later stages. [Order requirements](REQUIREMENTS.md#order-management-dispatch-and-dashboard) · [Delivery stages](ROADMAP.md#order-and-dashboard-delivery)

| Check | Result |
| --- | --- |
| `npm.cmd run lint` | Passed with zero warnings. |
| `npm.cmd run typecheck` | Passed Next.js route type generation and strict TypeScript checking. |
| `npm.cmd run build` | Passed using the existing Webpack and WASM fallback. Windows Application Control blocked native SWC. Next.js reported that it skipped its build lock with WASM bindings. |
| `npm.cmd audit --include=dev --json` | The npm advisory service reported zero known vulnerabilities across runtime and development dependencies. The sandboxed request was blocked and the read-only request succeeded with registry access. |
| HTTP and production artifacts | Development `/` and `/dev/components` returned 200. Production `/` returned 200 without a showcase link. Direct and React Server Component requests to the showcase resolved to 404. The production server and browser artifacts contained no showcase content in the scan. |
| Responsive Chrome checks | No page-level horizontal overflow at 320, 390, 768, 1366, 1920, or 2560 px. Table scrolling stayed inside its container at 390 px. Tested touch controls and section links measured at least 44 px tall. |
| Accessibility and interaction | Checked 68 token contrast pairs across both themes. Verified keyboard menus and tabs, dialog focus containment and restoration, form error focus, reduced motion, toast feedback, and accessible names for representative controls and landmarks in Chrome's accessibility tree. Manual screen-reader testing remains outstanding and is tracked under M02.8. |
| Presentation preferences | Chrome verified light, dark, and system modes, response to system appearance changes, both densities, and persistence across reloads. |
| Repository hygiene | Checked whitespace in tracked and new files, local documentation links and anchors, all 14 main milestones, and the 32-file change inventory. The credential-pattern scan found no matches. |

The owner approved M02.2 and authorized committing and pushing the verified changes. M02.2 is complete. M02 remains the current milestone. M02.3 — Application Shell & Navigation is the next implementation task and awaits separate authorization. [M02 work breakdown](ROADMAP.md#m02-work-breakdown)

## December 8, 2026 — M02.3 application shell and navigation

- Began from the approved M02.2 commit `d48330b9348711d6accf8312cf7d7c7b0bb3eb26` with a clean `main` tracking `origin/main`.
- Added the shared `/workspace` layout, Dashboard preview, and 23 module destinations using one placeholder renderer. The registry supplies sidebar links, breadcrumbs, route titles, and capability metadata, including the nested Manage Orders destinations. The Command Center entry identifies M02.4 as planned. [Navigation](NAVIGATION.md#m023-shell-and-routes)
- Reused the approved design tokens, Lucide icons, shared overlays, and theme and density controls. Added the collapsible independently scrolling sidebar, responsive navigation drawer, synthetic profile, and browser-local selection of the demo workspace and desktop sidebar mode. [Design system](DESIGN_SYSTEM.md)
- Demonstrated synthetic company entitlements, configuration, technical availability, and capabilities using three companies. Switching to a company where the open page is unavailable returns to Dashboard. Opening a hidden destination directly shows a recovery link. M03 retains responsibility for production authorization and tenant isolation. [Workspace architecture](ARCHITECTURE.md#m023-customer-workspace)

| Check | Result |
| --- | --- |
| `npm.cmd run lint` and `npm.cmd run typecheck` | Passed with zero ESLint warnings and strict TypeScript enabled. |
| `npm.cmd run build` | Passed with Webpack and the SWC WASM fallback. Windows Application Control blocked native SWC, and Next.js reported that it skipped its build lock with WASM bindings. |
| Development and production routes | All 24 production workspace destinations returned HTTP 200 with correct titles, breadcrumbs, and preview content. An unknown workspace URL returned 404 within the shell. The showcase returned HTTP 200 in development and 404 for page and React Server Component requests in production. The production artifact scan found no showcase content. |
| `npm.cmd audit --include=dev --json` | The npm advisory service reported zero known vulnerabilities. The existing dependency manifest and lockfile are unchanged. |
| Chrome navigation and presentation | Verified direct access, refresh, browser back and forward, breadcrumbs, current and ancestor styles, icon tooltips, independently scrolling sidebar, all three synthetic workspace contexts, Dashboard fallback, profile Settings navigation, and persistence of workspace, sidebar, theme, and density. |
| Chrome layout and accessibility | No page-level horizontal overflow at 320, 390, 768, 1366, 1920, and 2560 px. Verified drawer layout at mobile and tablet widths, 44 px tested touch controls, skip link, focus containment and restoration, representative accessible names, and reduced motion. Checked 74 token contrast pairs across both themes. Manual screen-reader testing remains tracked in M02.8. |
| Repository hygiene | Checked 171 local links and anchors, all 14 main milestones, tracked and new file whitespace, and credential patterns. Verified the 18-file change inventory. |

M02.3 awaits owner review. M02 remains the current milestone, and M02.4 — Global Command Center awaits separate authorization. [M02 work breakdown](ROADMAP.md#m02-work-breakdown)

## December 8, 2026 — M02.3 owner visual review and final UI refinements

- The owner accepted the rendered light and dark shell, Manage Orders navigation, Pending Orders preview, collapsed sidebar, workspace switching, and profile preferences as the visual direction.
- Reused the shared Radix menu for **Switch workspace**. The options show synthetic companies, their roles, and the active choice. The avatar menu shows initials, name, and the current demo role. **Preferences** opens the existing theme and density dialog, and **Settings** opens the settings preview. [Workspace navigation](NAVIGATION.md#m023-shell-and-routes)
- Retained the 240 px expanded and 64 px collapsed sidebar, the approximately 56 px desktop header, and the 40 px comfortable and 32 px compact desktop rows. Narrow-screen navigation rows have a 44 px minimum.
- Chrome verified all three workspace roles, checked indicators, keyboard selection and Escape, focus restoration, Dashboard recovery and direct hidden-route handling, profile actions, appearance preferences after reload, and nested navigation in both sidebar modes. The workspace menu and active company name fit at 320 px. Layout checks passed at the six previously tested widths, and the contrast check passed 76 shared token pairs across both themes. Manual screen-reader testing remains in M02.8.
- ESLint, strict TypeScript, and the production build passed. Windows Application Control still blocks native SWC. Next.js built successfully using Webpack and the WASM fallback, which skips the build lock. All 24 workspace routes returned HTTP 200 in production. The development Component Showcase returned 200, and its production page and React Server Component requests resolved to 404. The production artifact scan found no showcase content.
- Git whitespace and documentation link checks passed. The 19-file M02.3 change set remains unstaged and uses the existing dependencies. The final refinements await owner approval.

## December 8, 2026 — M02.3 final approval

- The owner approved the application shell, all 24 registered destinations and their hierarchy, and the final workspace and profile menus. The owner authorized committing and pushing the 19-file M02.3 change set.
- Final verification passed ESLint with zero warnings, strict TypeScript, the Webpack production build, Git whitespace checks, and documentation link checks. The npm audit reported zero known vulnerabilities. The credential scan found no matches, and the workspace uses synthetic data. Windows Application Control still blocks native SWC. The verified WASM fallback skips the Next.js build lock.
- Chrome reconfirmed the workspace recovery paths, keyboard navigation, focus restoration, both sidebar modes, theme and density persistence, and responsive layout from 320 to 2560 px. All 24 production workspace routes returned HTTP 200, and an unknown workspace route returned 404 within the shell. The Component Showcase returned 200 in development and 404 for page and React Server Component requests in production. Manual screen-reader testing remains scheduled for M02.8.

M02.3 is complete. M02 remains the current milestone. M02.4 — Global Command Center is the next implementation task and awaits separate owner authorization. [M02 work breakdown](ROADMAP.md#m02-work-breakdown)

## December 8, 2026 — M02.4 Global Command Center

- Began from the approved M02.3 commit `eb010c866b6e0ac66ce1cef17b522e77e57663de` with a clean `main` tracking `origin/main`.
- Replaced the header placeholder with a shared Radix command palette. It discovers all eligible destinations from the existing registry and opens the existing display preferences dialog. Added locally ranked labels, synonyms and keywords, categorized results, short suggestions, and bounded recent destination IDs scoped to the demo user and workspace. Capability filtering precedes ranking and runs again at activation. [Search behavior](NAVIGATION.md#m024-local-search) · [Architecture](ARCHITECTURE.md#m024-local-command-search)
- Chrome verified the header trigger, Ctrl+K, simulated macOS Cmd+K, search and ranking examples, empty announcements, keyboard and touch activation, focus restoration, history from sidebar and palette visits, reload persistence, invalid and blocked storage, and stale-result rejection after a workspace change. The existing switcher, profile preferences, sidebar and mobile drawer passed regression checks.
- Verified the palette at 320, 390, 768, 1366, 1920, and 2560 px and checked internal scrolling on a 320 × 410 px touch viewport. Comfortable and compact desktop results measured 55 px and 47 px. Tested mobile controls measured at least 44 px. Checked the accessibility tree and 76 contrast pairs. Manual screen-reader testing remains in M02.8.
- ESLint, strict TypeScript, and the production build passed. Windows Application Control still blocks native SWC. Next.js built using the existing Webpack and WASM fallback, which skips the build lock. The npm audit reported zero known vulnerabilities. The dependency manifest and lockfile are unchanged.
- All 24 workspace pages returned HTTP 200 with the command trigger in production. An unknown workspace route returned 404 within the shell. The Component Showcase returned 200 in development and 404 for page and React Server Component requests in production. The production artifact scan found no showcase content.
- Verified the 14-file scope, Git whitespace, local documentation links, all 14 milestones, and the existing registry IDs and paths. The credential scan found no matches. M02 remains the current milestone. M02.4 is in progress pending owner visual and functional approval.

## December 8, 2026 — M02.4 owner review and spelling refinement

- The owner accepted the rendered palette and reported 10 of 11 manual search tests passing. The remaining case, `drvier`, exposed the previous comparison against the plural Drivers label.
- Added common singular and plural comparisons and a bounded edit-distance fallback for eligible labels, synonyms, and keywords. Direct matches keep their existing priority. Short and identifier-like queries use direct matching. [Search behavior](NAVIGATION.md#m024-local-search)
- `npm.cmd run test:command-search` passed all 17 regression tests for the owner examples, extra and incorrect letters, direct ranking, and capability restrictions. Chrome verified the owner examples, the `xyz123` empty state, hidden Finance and Fleet filters, and touch activation of Drivers through `drvier`.
- ESLint, strict TypeScript, the production build, Git whitespace checks, and documentation checks passed. The build used the existing Webpack and WASM fallback. All 24 production workspace routes returned HTTP 200, and the development Component Showcase returned 404 in production. The refinements await owner approval.

## December 8, 2026 — M02.4 final approval

- The owner approved the Global Command Center and final typo tolerance and authorized committing and pushing the 16-file M02.4 change set. The shared shell, design system, and all 24 registered destinations were reviewed. Browser capabilities remain a synthetic demonstration. M03 retains responsibility for production authorization and tenant isolation.
- The final `npm.cmd run test:command-search` run passed all 17 tests. The command remains available for future changes to the registry and search behavior. The test script is the only package manifest change, and the dependency audit reported zero known vulnerabilities.
- Chrome reconfirmed matching and ranking, typo examples, capability filtering, workspace-scoped history, keyboard and touch activation, focus restoration, preferences, and responsive layouts from 320 to 2560 px. Cmd+K was verified through macOS shortcut emulation. Manual screen-reader testing remains scheduled for M02.8.
- ESLint completed with zero warnings. Strict TypeScript, the production build, Git whitespace checks, and documentation checks passed. Windows Application Control still blocks native SWC. The verified Webpack and WASM fallback skips the Next.js build lock.
- All 24 production workspace routes returned HTTP 200 with the Command Center trigger, and an unknown route returned 404 within the shell. The Component Showcase returned 200 in development and 404 for page and React Server Component requests in production. The production artifact scan found no showcase content. The credential scan found no matches, and the reviewed files use synthetic data.

M02.4 is complete. M02 remains the current milestone. M02.5 — Dashboard is the next implementation task and awaits separate owner authorization. [M02 work breakdown](ROADMAP.md#m02-work-breakdown)

## December 8, 2026 — M02.5 operational dashboard

- Began from approved commit `34d276f70a93c8480969876081a634ab47775009` with a clean `main`. Implemented the synthetic Dashboard at the existing `/workspace` destination for the three demo companies. Kept all 24 registry destinations and the existing Command Center. [Dashboard](DASHBOARD.md)
- Separated current pending and assigned work and resource snapshots from Today, This Week, and This Month metrics. The order table shows appointment times, assignments, next-stop ETA or actual arrival, lifecycle, and independent alerts. Shared mock capability checks filter data and links before rendering, including financial values and activity. The component showcase uses Alerts separately from order status.
- Recorded the owner requirements for per-stop operational events, manual ETA without GPS, independent alerts, connected operational legs, trailer handling, Partial and Final POD, transaction and audit integrity, and financial and cargo totals. Proposed implementation details and dependencies remain in their future milestones. [Order lifecycle](ORDER_LIFECYCLE.md) · [ETA and alerts](ETA_AND_ALERTS.md) · [Split Order](SPLIT_ORDER.md) · [Delivery dependencies](ROADMAP.md#operational-delivery-dependencies)
- Chrome verified the six requested widths, keyboard period selection, KPI order navigation, both sidebar modes, light, dark and system themes, display densities, capability-based company switching, and contained table scrolling. The table fit at 1366 px, and the measured comfortable and compact rows were 44 px and 37 px. Manual screen-reader testing remains in M02.8.
- `npm.cmd run test:dashboard` passed all 13 tests, and `npm.cmd run test:command-search` passed all 17 existing tests. ESLint, strict TypeScript, and the production build passed. Windows Application Control still blocks native SWC. The existing Webpack and WASM fallback worked and skipped the Next.js build lock. The npm audit reported zero known vulnerabilities.
- All 24 production workspace routes returned HTTP 200. An unknown workspace route and production Component Showcase page and React Server Component requests returned 404. The development showcase returned 200. The production artifact scan found no showcase content. Chrome verified dashboard interactions in the production build and captured the requested desktop, mobile, density, and workspace views.
- Checked 88 shared contrast pairs, Git whitespace, local documentation links, all 14 milestones, and the changed-file inventory. The credential scan found no matches. M02.5 remains in progress pending owner visual and functional approval.

## December 8, 2026 — M02.5 owner clarification and review handoff

- Applied the confirmed lifecycle in the three synthetic Dashboard contexts. The examples distinguish assignment from dispatch, pickup departure from transit commencement, and delivery arrival or departure from completion. The loaded trailer handover example keeps a later stop open and shows the separate missing Partial POD alert. Recent activity can display actual and recording timestamps. [Dashboard examples](DASHBOARD.md#synthetic-lifecycle-examples)
- Recorded the future pickup and delivery actions, separate customer roles, default child billing inheritance, permission-controlled child Bill To Customer override, and operational and financial audit requirements. Kept allocation and invoicing decisions in M08. [Order lifecycle](ORDER_LIFECYCLE.md) · [Split Order](SPLIT_ORDER.md#billing-information) · [Audit trail](AUDIT_TRAIL.md#business-record-history)
- Passed all 18 Dashboard tests and 17 command-search tests, ESLint, strict TypeScript, the production build, Git whitespace checks, and local documentation link checks. Production returned HTTP 200 for all 24 registered workspace routes and HTTP 404 for an unknown workspace route and the Component Showcase.
- Chrome verified all three demo contexts, keyboard changes to reporting period and company, status and alert independence, the actual and recording timestamps, and dark compact rendering. Long status labels wrap in the order table. The dashboard stayed within the page at 320, 390, 768, 1366, 1920, and 2560 px, and the table fit at 1366 px. Narrow-width table scrolling remained within the labeled region.
- M02.5 implementation is complete and awaits owner review. The handoff contains the synthetic Dashboard and requirements documentation. Live operations, server-side authorization, audit persistence, and integrations follow the approved delivery sequence. Manual screen-reader testing remains in M02.8. [Roadmap](ROADMAP.md#operational-delivery-dependencies)

## December 8, 2026 — M02.5 final outstanding requirements verification

- Removed the appointment tolerance from the synthetic ETA comparison. Verified that a 12:05 estimate for an exact 12:00 appointment displays **5 min late**. Documented the exact appointment comparison, 90-minute freshness rule, and independent alert severity. Demo Logistics retains manual ETA and the corresponding contextual alert when Live Tracking is unavailable. The existing alert scope filters continue to protect GPS, equipment, and document details. [ETA and operational alerts](ETA_AND_ALERTS.md#m025-presentation-choices)
- Added the labeled Pickup and Delivery legend and user or system attribution in Recent operational activity. Chromium verified the legend and count headers in the accessibility tree, contextual alert reasons and restrictions across the demo companies, both actor types with their order and recorded time, and the table layout at 1366 and 390 px. Manual screen-reader testing remains in M02.8. [Dashboard](DASHBOARD.md)
- Verified the Split Order requirements for in-context customer creation and form state, multiple sequential splits, and inheritance of BOL, pieces, and weight. Made automatic tenant-scoped number generation and saved-customer selection explicit in the workflow. [Split Order](SPLIT_ORDER.md#split-order-workflow)
- Passed all 21 Dashboard tests and all 17 Command Center tests, ESLint, strict TypeScript, and the production build. The npm audit included development dependencies and reported zero known vulnerabilities. The final refinements are ready for owner approval.

## December 8, 2026 — M02.5 final approval

- The owner approved the Dashboard and its documented operational requirements and authorized repository synchronization. Reviewed the complete change against `34d276f70a93c8480969876081a634ab47775009`. Used **Pending Assignment** for the order status and **Pending Orders** for the dashboard count and navigation. The release includes the synthetic Dashboard, verification, and requirements documentation. [Dashboard](DASHBOARD.md) · [Order lifecycle](ORDER_LIFECYCLE.md)
- Passed all 21 Dashboard tests and 17 Command Center tests, ESLint, strict TypeScript, and the Webpack production build. The npm audit included development dependencies and reported zero known vulnerabilities. Verified the dependency manifest and lockfile, the documented Windows Webpack/WASM fallback, local links, Git whitespace, and credential patterns on the reviewed files. The Dashboard fixtures contain synthetic data.
- Chromium verified the shell, search, workspace switcher, light, dark, and system themes, both densities, reporting periods, scoped widgets and alerts, exact ETA, manual ETA without Live Tracking, the activity legend, and actor attribution. Contained the table's positioned screen-reader text within its scroll region and verified layouts at 320, 390, 768, 1366, 1920, and 2560 px. All 24 registered workspace routes returned HTTP 200. The production Component Showcase returned HTTP 404 for page and React Server Component requests.
- M02.5 is complete. M02 remains the current milestone. M02.6 — Productivity & Personalization is the next implementation task and awaits separate owner authorization. Manual screen-reader testing remains in M02.8. [Roadmap](ROADMAP.md#m02-work-breakdown)

## December 8, 2026 — M02.6 productivity and personalization

- Implemented the authorized M02.6 work from clean approved commit `51bfae6485d5060d47059e17f113f8e72f933cc7`. Added registry-backed Favorites and the Create Order preview menu, a keyboard shortcut reference, workspace entry and reporting defaults, and controls for existing Recent page presentation and history. Preserved all 24 registered destinations and the existing display and sidebar preferences. [Personalization](PERSONALIZATION.md) · [Navigation](NAVIGATION.md)
- Added typed Dashboard widget and column registries backed by the existing capability evaluation. Users can preview, reorder, hide, save, cancel, and reset eligible widgets, and configure optional columns with Order ID always visible. Synthetic user and workspace scoping, versioned validation, and an in-memory fallback keep preferences separate from company policy and M02.5 calculations. Documented the M03 account integration, M04 Saved Views, and deferred regional preferences. [Dashboard](DASHBOARD.md) · [Architecture](ARCHITECTURE.md#m026-personalization)
- Passed 17 Command Center, 21 Dashboard, and 13 personalization regression tests, ESLint, strict TypeScript, and the Webpack production build. The dependency audit included development dependencies and reported zero known vulnerabilities. The lockfile and dependency versions were preserved. Git whitespace, local documentation links, milestone consistency, and credential pattern checks passed.
- Chromium verified both sidebar modes and the mobile drawer, Quick Create, saved and canceled widget changes, column persistence, exact and manual ETA, recent and landing behavior, restricted workspace controls, and light, dark, and system themes in both density options. Layouts and dialogs had no page-level horizontal overflow at 320, 390, 768, 1366, 1920, and 2560 px. Checked keyboard and touch interactions, focus restoration and containment, pressed state and dialog names in Chromium's accessibility tree, reduced motion, and 16 relevant text, control, and focus contrast pairs. Manual screen-reader testing remains in M02.8.
- All 24 registered workspace routes returned HTTP 200 in production. The Component Showcase returned 200 in development and 404 for production page and React Server Component requests. Eleven local review screenshots are in the ignored `.cache/m026-review` directory. M02.6 remains in progress pending owner visual and functional approval. [Roadmap](ROADMAP.md#m02-work-breakdown)

## M02.6 final approval and synchronization

- On December 8, 2026, the owner approved the visual direction and all eight review areas, authorized the ETA formatting refinement, and approved committing and pushing M02.6. ETA uses completed days, hours, and minutes for early and late differences, including **21h 40min late** for 1,300 minutes. Exact comparisons, calculations, alert severity, stale and unknown estimates, actual arrivals, and manual ETA behavior follow the existing model. [ETA presentation](ETA_AND_ALERTS.md#m025-presentation-choices)
- The previous development log records a timeout loading `app/workspace/layout.js` and a React script-rendering warning. The underlying causes remain unconfirmed. A fresh Chromium profile against the active Webpack development server verified the initial load, normal reload, cache-bypassing hard reload, workspace navigation, and interactive controls. The layout script loaded successfully and the browser reported zero warnings, errors, or script failures. The existing Windows Webpack/WASM fallback was preserved.
- Passed all 17 Command Center tests, 24 Dashboard tests including three ETA formatting tests, 13 personalization tests, and ESLint. Strict TypeScript and the Webpack production build passed from a source-identical validation copy with isolated generated route types. The active development workspace contained both generated declaration sets, which produced a duplicate `LayoutProps` diagnostic during the first typecheck attempt. The validation copy kept the active development server and its files available.
- Chromium verified the production Dashboard, workspace isolation, Favorites, Quick Create, save and reset behavior, columns, landing and deep links, themes, density, and six desktop and mobile widths. All 24 registered workspace routes returned 200. The production Component Showcase returned 404 for page and React Server Component requests. The dependency audit included development dependencies and reported zero known vulnerabilities. Documentation links, milestone consistency, whitespace, and credential pattern checks passed.
- M02.6 is complete and owner-approved. M02 remains the current milestone. M02.7 — AI Assistant Interface is next and awaits separate owner authorization. Manual screen-reader testing remains in M02.8. [Roadmap](ROADMAP.md#m02-work-breakdown)

## December 9, 2026 — M02.7 AI Assistant interface

- Implemented the authorized free-form local preview from approved commit `92645bdea533d28f8c24189a0a68e0f23f146278`. Eligible users can open, expand, restore, and close the desktop panel or use the narrow-screen modal. The bounded in-memory session supports plain-text messages, New Chat, chat selection, and explicit registry navigation. The three demo companies and alternate Demo Transport access context exercise the four requested access states. [AI Assistant](AI_ASSISTANT.md)
- Recorded the owner requirements for shared, company, personal, conversation, workflow, and improvement knowledge, controlled adaptation, proactive assistance, autonomy, entitlement, oversight, AI Activity Center, retention, provider evaluation, security, and audit. The preview uses a local provider boundary. Detailed production policies, providers, and memory infrastructure await their approved stages. [Memory and learning](AI_MEMORY_AND_LEARNING.md) · [AI governance and security](AI_GOVERNANCE_AND_SECURITY.md)
- Passed 17 Command Center, 24 Dashboard, 13 personalization, and 10 Assistant tests, ESLint, strict TypeScript, and the Webpack production build. Used a source-identical validation copy to isolate generated types from the active development server. Preserved the Windows Webpack/WASM fallback. The dependency audit included development dependencies and reported zero known vulnerabilities. Dependency versions and lockfile, Git whitespace, credential patterns, documentation links, and all 14 milestones were verified.
- Chromium verified fresh development load, normal reload, cache-bypassing hard reload, workspace navigation, the existing Dashboard and personalization controls, and the assistant flows. Development and production reported zero browser warnings, errors, or script failures. The earlier M02.6 chunk timeout and script warning did not recur. Their original causes remain unconfirmed. All 24 registered production destinations returned HTTP 200. The Component Showcase returned 200 in development and 404 for production HTML and React Server Component requests.
- Verified 320, 390, 768, 1366, 1920, and 2560 px layouts, long text and internal scrolling, literal markup handling, session scope and reset, keyboard operation and focus restoration, desktop focus escape, modal focus containment, touch targets, accessibility-tree dialog and log names, themes, density, reduced motion, and 18 related light and dark contrast pairs. Manual screen-reader testing remains scheduled for M02.8.
- Ten representative screenshots are in the ignored `.cache/m027-review` directory. The verified development preview remains available at `http://localhost:3000/workspace`. M02 remains the current milestone. M02.7 is in progress pending owner visual and functional approval. [Roadmap](ROADMAP.md#m02-work-breakdown)

## December 9, 2026 — M02.7 owner review refinements

- The owner approved the existing Assistant visual direction. Enter and Send submit once, Shift+Enter inserts a newline, and IME confirmation stays in the composer. Successful sends clear the input and retain focus. The transcript follows new exchanges while the reader is near the bottom.
- Unique eligible page requests open one new tab, including the Create Order preview. The original page, panel, and conversation remain open. The receiving tab independently validates the registered destination and synthetic workspace context. Popup blocking produces an accessible fallback link. Prior messages and chat restoration only render the recorded response. [Assistant navigation](AI_ASSISTANT.md#navigation-and-provider-boundary)
- Recorded the owner requirement to avoid redundant interaction for clear, authorized, low-risk requests. M11 covers contextual follow-ups, company knowledge, operational context, persistent memory, learning, and authorized business execution with the existing governance requirements. Asynchronous navigation requires a browser-compatible way to open the result. [Governance](AI_GOVERNANCE_AND_SECURITY.md#business-action-integrity)
- Passed 24 Dashboard, 17 Command Center, 13 personalization, and 16 Assistant tests. ESLint, strict TypeScript, the Webpack production build, documentation links, whitespace, and credential pattern checks passed. TypeScript and the build used an isolated copy with the Windows WASM fallback. The build reported a workspace-root warning for the two lockfiles in the nested validation setup. The dependency audit included development dependencies and found zero known vulnerabilities.
- Chrome verified development and production keyboard behavior, IME event handling, 320 and 390 px modal layouts, automatic navigation, blocked-popup fallback, stale access rejection, original tab preservation, demo identity, chat restoration, and fresh, normal, and cache-bypassing loads. The prior chunk error and React script-rendering warning did not recur. All 24 production destinations returned HTTP 200. The Component Showcase returned 200 in development and 404 for production HTML and React Server Component requests.
- The development preview remains at `http://localhost:3000/workspace`. M02.7 is in progress pending final owner approval. [Roadmap](ROADMAP.md#m02-work-breakdown)

## December 9, 2026 — M02.7 final owner approval

- The owner reviewed and approved the completed Assistant interface and final keyboard and new-tab refinements. The preview keeps bounded conversations in memory by synthetic company and user. The approved local provider supports deterministic registry navigation, opens eligible pages with destination checks and an accessible popup fallback, and preserves the original workspace and session. [AI Assistant](AI_ASSISTANT.md)
- The owner approved the future context, memory, learning, proactive assistance, and governance requirements. Company and user authorization, Basic exclusion, purpose-bound oversight, security, provider review, privacy, retention, validated business services, and audit remain delivery requirements. Live models, persistent memory, business mutations, and autonomous execution remain outside M02.7. [AI memory and learning](AI_MEMORY_AND_LEARNING.md) · [AI governance and security](AI_GOVERNANCE_AND_SECURITY.md)
- Final verification passed all 70 regressions, ESLint, strict TypeScript, and the Webpack production build. An isolated source copy used the existing workspace dependencies and Windows WASM fallback, with separate generated route types and no duplicate-lockfile warning. The dependency audit included development dependencies and found zero known vulnerabilities.
- Chrome verified the desktop panel and narrow modal, keyboard and IME handling, conversation history, automatic tabs and popup fallback, all four access contexts, the Command Center, and Preferences in development and production. Fresh loads, regular reloads, and cache-bypassing reloads reported no browser errors or warnings. The historical chunk load error and React script-rendering warning did not recur. Their original causes remain unconfirmed.
- All 24 production workspace destinations returned HTTP 200. The Component Showcase returned 200 in development and 404 for production HTML and React Server Component requests. Documentation links, milestone consistency, whitespace, and credential pattern checks passed.
- M02.7 is complete. M02 remains the current milestone. M02.8 — Final Quality Assurance is next and awaits separate owner authorization, including manual screen-reader testing. [Roadmap](ROADMAP.md#m02-work-breakdown)

## December 9, 2026 — M02.8 application foundation QA

- Verified the owner-approved baseline `0e3fa16f613763fe49ad425dc1f6f727cc89b6a5` and preserved the 24-destination registry, approved Dashboard and ETA calculations, synthetic access rules and Assistant scope. Fixed malformed theme recovery at startup and the shared spacing token merge that could override explicit narrow-screen control sizes. Added two focused regressions. [QA findings](M02_QA_REPORT.md#confirmed-findings-and-resolutions)
- Passed all 72 regressions, ESLint, strict TypeScript, the isolated Webpack production build with Windows WASM fallback, the dependency audit including development dependencies, and documentation, whitespace and credential pattern checks. Verified the production routes, Showcase isolation, browser interactions and reloads, and representative layouts across the six requested widths. Captured 14 production screenshots and recorded local production timing samples. [Verification results](M02_QA_REPORT.md#verification-results-and-visual-evidence)
- Manual screen-reader testing remains outstanding. The QA report contains owner scenarios and closure conditions. Recorded a proposed M03 implementation sequence and the decisions needed for trusted identity, tenant policy, environment isolation, audit and recovery. M02 remains current. M02.8 is in progress pending owner approval. [Accessibility owner verification](M02_QA_REPORT.md#accessibility-owner-verification) · [M03 readiness](M03_READINESS.md)

## December 12, 2026 — M02.8 final owner approval and M02 closure

- Confirmed `main` and live GitHub `main` at the approved starting commit `0e3fa16f613763fe49ad425dc1f6f727cc89b6a5`. Verified the M02.8 implementation, both focused tests and both reports survived reopening. The corrections retain the System fallback for malformed saved themes and preserve explicit control sizes under Compact density. [QA findings](M02_QA_REPORT.md#confirmed-findings-and-resolutions)
- Recorded the owner's 12 functional passes and seven manual accessibility passes after reopening the development environment. The manual results cover the reported review areas. This scope does not establish full WCAG 2.2 AA conformance. [Functional owner verification](M02_QA_REPORT.md#functional-owner-verification) · [Accessibility owner verification](M02_QA_REPORT.md#accessibility-owner-verification)
- Repeated all 72 regressions, ESLint, strict TypeScript, the isolated Windows Webpack/WASM build, the dependency audit including development dependencies, and the documentation links, whitespace and credential scans. The audit found zero known vulnerabilities. The final production browser matrix passed 88 assertions and all 24 registered destinations returned 200. The Showcase returned 200 in development and 404 for production HTML and React Server Component requests. Fresh and reloaded development and production checks did not reproduce the historical chunk load or React script-rendering warnings. [Final verification](M02_QA_REPORT.md#verification-results-and-visual-evidence)
- The owner approved M02.8 and closure of M02 and authorized committing and pushing the verified files. No confirmed Critical or High defects remain in the synthetic scope. The development preview remains at `http://localhost:3000/workspace`. M03 awaits separate authorization and its proposed architecture, infrastructure choices and illustrative costs remain pending approval. [Roadmap](ROADMAP.md#m02-work-breakdown) · [M03 readiness](M03_READINESS.md)

## December 15, 2026 — M03.1 architecture planning

- Verified clean local and live GitHub `main` at the owner-approved M02 closure commit `a4eeb2d6319817f6c85d0e0b58ed4de7f6520fec` before editing. Reviewed the synthetic frontend, approved requirements, M02 QA and M03 readiness assessment.
- Drafted eleven proposed subtasks, a decision matrix, a threat model and environment/cost options. Recommended a modular Next.js backend, shared tenant-scoped PostgreSQL with additional row-level controls, and a Drizzle/node-postgres feasibility candidate. No tool or provider was selected. [Implementation plan](M03_IMPLEMENTATION_PLAN.md) · [Architecture proposal](M03_ARCHITECTURE_PROPOSAL.md) · [Threat model](THREAT_MODEL.md) · [Infrastructure and costs](INFRASTRUCTURE_AND_COSTS.md)
- Verified local documentation links, whitespace, the 14-milestone roadmap, 23 threat entries, 20 confirmed or proposed decision entries, budget arithmetic and the documentation-only diff. The credential-pattern scan reported no matches.
- M03.1 is documentation only. The owner decision checklist and technical proposals await review. M03.2, backend implementation, installation, provisioning and spending have not started. [Owner decision checklist](M03_IMPLEMENTATION_PLAN.md#owner-decision-checklist)

## M03.1 final owner approval

- The owner approved the modular Next.js architecture, shared tenant-scoped PostgreSQL, tenant-aware relationships, row-level security alongside server authorization, and separate migration, runtime and recovery roles. Drizzle and node-postgres are the preferred feasibility candidates. Compatibility and security verification remain prerequisites to final tooling acceptance. [Decision matrix](M03_ARCHITECTURE_PROPOSAL.md#decision-matrix)
- Authorized bounded M03.2 with synthetic local data and EUR 0 in added infrastructure spending. Windows policy changes, hosted services, authentication and later work remain outside the authorization. The owner authorized separate synchronization of the nine M03.1 documentation files after link, milestone consistency and credential-pattern checks. [Implementation plan](M03_IMPLEMENTATION_PLAN.md)
- Committed only the nine M03.1 documents as `be559b2f70cdc5d8e3184ee1e71539ca0af47b9c`. Verified local `main`, `origin/main`, and live GitHub `main` matched before starting M03.2.

## December 15, 2026 — M03.2 PostgreSQL database foundation

- Verified and ran the official PostgreSQL 18.7 x64 binary archive under a standard Windows account. Bootstrapped a dedicated synthetic loopback cluster with SCRAM and distinct migration, runtime, and backup roles. Kept PostgreSQL credentials, data, and recovery artifacts in ignored local paths. [Windows setup](M03_DATABASE_FOUNDATION.md#windows-setup)
- Added company and identity references, tenant-scoped memberships and audit events, forced row-level policies, a tenant-aware actor foreign key, a transaction-scoped server API, and an idempotent seed. The Drizzle TypeScript compatibility probe produced 70 upstream declaration diagnostics. The local setup uses Drizzle for its JavaScript migration and seed CLI and typed node-postgres for server access. [Tooling decision](DECISIONS.md#m032-approved-database-tooling)
- Verified two applied SQL migrations, nine database tests, and an isolated restore with matching data, migration ledger and sequence, owners, grants, forced RLS, policies, constraints, and tenant function. The backup drill identified a missing read grant on the ledger sequence, which the second migration addresses. The backup role remains unable to advance the sequence. [Database and restore evidence](M03_DATABASE_FOUNDATION.md#verification-on-december-15-2026)
- Passed all 72 application regressions, ESLint, strict TypeScript, the isolated Webpack/WASM production build, and the dependency audit with zero known vulnerabilities. Chromium passed 88 assertions and all 24 registered production destinations returned 200. The Showcase returned 200 in development and 404 for production page and React Server Component requests.
- M03.2 awaits owner review. Its files remain local and uncommitted. M03.3 has not started. [Roadmap](ROADMAP.md)

## M03.2 final owner approval

- The owner approved the verified database foundation and hybrid tooling and authorized local M03.3 authentication and sessions. Reconciled all 19 changed files with the approved inventory. The credentials, database files, backups, logs, native binaries, and validation evidence remain in ignored local paths. [Database foundation](M03_DATABASE_FOUNDATION.md)
- Repeated the migration and seed, nine database regressions, 72 application regressions, ESLint, strict TypeScript, the Webpack production build, and the dependency audit with zero reported vulnerabilities. A fresh logical restore into `sumitech_restore_20261215223327457` matched the source data, audit, schema security, and migration state. Local documentation links, whitespace, and credential-pattern checks passed.
- Committed the 19 approved files as `8b6d40877b5651ec515fbe442aa5985fcf22785c` and verified a clean local `main`, tracking `origin/main`, and live GitHub `main` at that commit before starting M03.3.

## December 16, 2026 — M03.3 local authentication and sessions

- Selected Better Auth 1.7.30 after reviewing current official documentation and published advisories for Better Auth, Auth.js, and SuperTokens. The pinned Bun SQLite declaration supplies an upstream type reference while preserving existing compiler checks and the Node.js runtime. [Library evaluation](M03_AUTHENTICATION_FOUNDATION.md#library-selection)
- Added invitation-only synthetic accounts, email verification, password recovery, a protected account page, database-backed sessions and revocation, per-account throttling, and append-only global authentication audit. Kept the M02 workspace independent of authentication and left company authorization to its approved milestone. [Authentication and database boundaries](M03_AUTHENTICATION_FOUNDATION.md#database-boundaries)
- A reset regression caught a table-specific audit field error. Forward migration `0003_authentication_audit_transitions.sql` corrected it. Browser testing found that a new invitation opened in the same tab could retain the previous state and that a form could submit before hydration. The invitation updates when its fragment changes. Forms wait for hydration and use POST as the native fallback. Sign-in, verification, recovery, and logout load their destination directly.
- Passed 11 authentication, nine database foundation, and 72 application regressions. ESLint, strict TypeScript, and the Webpack/WASM production build passed. npm reported zero known vulnerabilities. The database outage returned a generic 503 without cookies while M02 remained available, and PostgreSQL restarted successfully. [Verification results](M03_AUTHENTICATION_FOUNDATION.md#verification-completed-december-16-2026)
- Chromium passed 21 authentication and 88 production workspace assertions. Captured nine authentication screenshots. All 24 registered workspace routes returned 200, and the production Showcase and local authentication surfaces returned 404. The local auth preview and PostgreSQL remain running for owner review. The M03.3 files are local and uncommitted. [Review process](M03_AUTHENTICATION_FOUNDATION.md#local-test-process)

## M03.3 final owner review and Remember Email

- The owner passed the manual authentication review and identified credential field persistence after sign-out and reload as the remaining refinement. Added an opt-in Remember email control. It saves only the email from a successful sign-in and clears the address when unchecked. Retained the standard browser autocomplete attributes for credential managers. [Owner review and verification instructions](M03_AUTHENTICATION_FOUNDATION.md#final-owner-review-and-sign-in-preferences)
- Chromium passed 15 refinement checks, including full browser restarts before and after signing out, email-only storage and removal, a blank password after reload, accessible labels, and narrow-screen layout. The final refinement awaits owner verification. [Chromium verification](M03_AUTHENTICATION_FOUNDATION.md#final-owner-review-and-sign-in-preferences)
- The final rerun passed 15 authentication and preference tests, nine database tests, and 72 application regressions. ESLint, strict TypeScript, and the Webpack production build passed. The refinement remains local and unstaged.

## M03.3 final owner approval

- The owner passed the manual authentication and sign-in refinement checks and approved the local foundation, including browser restart, optional email recall, explicit sign-out, and password-manager compatibility. MFA, SSO, production email, TLS, and production abuse controls retain their release gates. [Final authentication review](M03_AUTHENTICATION_FOUNDATION.md#final-owner-review-and-sign-in-preferences)
- Reconciled the 35 approved files and repeated all 15 authentication and preference tests, nine database tests, and 72 application regressions. ESLint, strict TypeScript, Webpack production build, documentation links, whitespace, and credential scans passed. The dependency audit found zero known vulnerabilities. The owner authorized synchronization and M03.4 local implementation.
- Committed the 35 approved files as `a8cdff1f0f9f508fe4c9246f0812a421f78c8d41`. Verified clean local `main`, tracking `origin/main`, and live GitHub `main` at that commit before beginning M03.4.

## December 16, 2026 — M03.4 tenant and company membership

- Added independent company and membership lifecycles, retained removed memberships for audit, and enforced last eligible owner protection under concurrent changes. Implemented the directory and URL-scoped company selection with current session and membership verification, forced RLS, transaction-local context, and read-only tenant runtime grants. [Tenant architecture](M03_TENANT_MEMBERSHIP_FOUNDATION.md#trusted-tenant-context)
- Passed 11 tenant tests, 15 existing authentication tests, nine database foundation tests, and 72 application regressions on the migrated environment. ESLint, strict TypeScript, the Webpack production build, and the dependency audit passed. Verified fresh migration replay and restored a matching data and security snapshot into a separate database. [Verification and recovery](M03_TENANT_MEMBERSHIP_FOUNDATION.md#verification-and-release-gates)
- Verified the 24 registered production workspace destinations and 88 production browser assertions. Captured six company interface screenshots after 10 behavioral checks. The Chromium clean-console check reproduced the existing inline-script warning on the company denial pages. M03.4 remains local for owner review at the isolated preview on port 3064. [Company review](M03_TENANT_MEMBERSHIP_FOUNDATION.md#company-selection-and-local-review)
- Diagnosed a checkout timeout in the local authentication lock pool during concurrent password reset. Increased the wait limit for that pool to 15 seconds and retained its two-connection cap. Fixed a separate race where the synthetic inbox could expose a partially written message to a reader. The company preview passed all 15 authentication tests and a separate repeat of the invitation and concurrent-reset checks after both fixes. [Verification and pool configuration](M03_TENANT_MEMBERSHIP_FOUNDATION.md#verification-and-release-gates)

## December 17, 2026 — M03.4 final owner review refinements

- The owner verified Company Alpha and Company Beta in separate tabs under the `both` identity and confirmed the expected behavior when changing accounts in a shared browser session. Final owner acceptance remains pending.
- Reproduced the React warning on direct company denials. Prepared appearance settings before the provider mounts when the framework builds the denial in the browser. Retained the original initial-document scripts and verified the denial HTTP 404, generic copy, and noncached response. [Owner review and refinements](M03_TENANT_MEMBERSHIP_FOUNDATION.md#december-17-2026-owner-review-and-refinements)
- Passed 15 authentication, 11 tenant, nine database foundation, and 72 application regressions. ESLint, strict TypeScript, and the Webpack production build passed. Verified 24 production workspace routes and 88 production Chromium checks.
- Passed 25 company Chromium checks with no console warnings, including keyboard activation, accessibility-tree semantics, pre-hydration appearance, and tab reauthorization after switching accounts. Five axe-core scans reported zero violations. Manual screen-reader evidence remains pending. [Automated browser evidence](M03_TENANT_MEMBERSHIP_FOUNDATION.md#automated-company-accessibility-and-browser-verification) · [Manual screen-reader verification](M03_TENANT_MEMBERSHIP_FOUNDATION.md#manual-screen-reader-verification)

## M03.4 final owner approval

- The owner passed all final manual company tests, including Windows Narrator and manual accessibility verification, and approved M03.4. The owner authorized repository synchronization and implementation of M03.5. [Owner verification](M03_TENANT_MEMBERSHIP_FOUNDATION.md#december-17-2026-owner-review-and-refinements)
- Repeated 15 authentication, 11 tenant, nine database foundation, and 72 application regressions. ESLint, strict TypeScript, the production build, 25 company Chromium checks, and five axe-core scans passed. The dependency audit reported zero known vulnerabilities. The previously verified fresh replay and isolated restore use the same migration files. [Verification and recovery](M03_TENANT_MEMBERSHIP_FOUNDATION.md#verification-and-release-gates)
- Rechecked 24 production workspace destinations, eight gated or unknown routes, and all 88 production Chromium checks before synchronization.
