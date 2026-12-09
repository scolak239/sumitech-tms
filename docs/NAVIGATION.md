# Navigation and command discovery

## Confirmed navigation requirements

Keep application navigation consistent, quick to scan, and expandable as modules are delivered. Make frequent destinations available through favorites, global search, or shortcuts. Target one or two navigation interactions for common operational workflows wherever practical. Make unavailable capabilities clear in design demonstrations, and expose available routes and actions in the working shell. [UX principles](UX_PRINCIPLES.md)

## Approved sidebar hierarchy

Use a collapsible 240 px sidebar with labeled module groups and a 64 px collapsed rail. Show the current destination and expand its ancestors on route changes. Desktop rows have a 40 px comfortable and 32 px compact minimum height at the default text size. Compact navigation retains accessible names and reveals full labels in tooltips and menus. The narrow-screen drawer uses the same destinations with 44 px minimum rows and returns focus to its trigger when dismissed.

The owner approved this hierarchy for M02.3. Availability follows the capability context. Destinations currently render previews for future modules.

| Sidebar item or group | Destinations |
| --- | --- |
| Dashboard | Dashboard |
| Operations | Manage Orders, Dispatch Board, Live Tracking |
| Fleet | Vehicles, Trailers, Maintenance |
| People | Drivers, Employees |
| Business Partners | Customers, Partners, Contacts |
| Finance | Invoices, Expenses, Payments, Profitability |
| Documents | Documents |
| Reports | Reports |
| Settings | Settings |

Propose a short favorites section for pinned destinations, a visible command center trigger, and a shared place for available Quick Create actions. A route or action should have one canonical label and destination across entry points. Confirm the group order and the most useful defaults with the owner and representative users.

## Manage Orders

| Destination | Scope |
| --- | --- |
| Create Order | Open the order creation workflow when available and permitted. |
| All Orders | Show all orders the user is permitted to see, regardless of lifecycle status. |
| Pending Orders | Show orders awaiting resource assignment, including orders created or imported in advance. |
| Assigned Orders | Show assigned orders and active transport orders. |
| Completed Orders | Show completed orders. |
| Cancelled Orders | Show cancelled orders. |

The expandable group uses shared order data with filtered views. Evaluate optional sidebar counters for authorized orders only and avoid a separate expensive query per view on routine navigation. M02.3 demonstrates the structure and visibility using a synthetic capability context. [Order requirements](REQUIREMENTS.md#order-management-dispatch-and-dashboard) · [Delivery stages](ROADMAP.md#order-and-dashboard-delivery)

The Dashboard links to the existing eligible order views and module previews through the shared registry. Future order list and detail surfaces should offer status-aware, permission-aware quick actions for ETA, stop events, and Split Order. [Dashboard](DASHBOARD.md) · [Order actions](ORDER_LIFECYCLE.md#future-configurable-order-tables-and-actions)

In M02.6, Favorites sits below Dashboard and adapts to the expanded sidebar, collapsed rail, and mobile drawer. The header Create menu and Command Center use the same registry and capability checks. Only the Create Order preview is offered in Quick Create. A preferred landing page applies from the general **Open workspace** link, and direct routes keep their normal behavior. [Personalization](PERSONALIZATION.md)

## M02.3 shell and routes

The shared App Router layout under `/workspace` renders the sidebar, header, breadcrumbs, and main landmark. `/workspace` opens Dashboard. Registered destinations such as `/workspace/orders/pending` and `/workspace/fleet/vehicles` use one route-driven placeholder. Groups organize their children without landing pages. Unknown workspace paths use the workspace not-found page.

`src/features/workspace/navigation.ts` is the typed registry for sidebar entries, breadcrumbs, route identifiers, icons, modules, descriptions, capability metadata, preview availability, synonyms, keywords, favorite eligibility, and commands. The header opens the Global Command Center from any workspace destination.

**Switch workspace** lists the synthetic companies with their roles and marks the active company. The avatar opens a demo profile menu with the current role, Preferences, and Settings. Preferences opens the existing dialog with theme, density, workspace settings, and a shortcut reference. The desktop rail preference and selected synthetic company are stored in the browser.

The same demo user has a different role in Demo Transport, Demo Logistics, and Demo Freight. The shell tests each destination against synthetic module availability, entitlements, company settings, and user capabilities. Groups with zero visible children are omitted. Switching to a company where the current page is hidden returns to Dashboard. Opening a hidden destination directly shows a demo-unavailable state with a Dashboard link. Browser state drives demonstration presentation only. Production authorization and tenant isolation belong to the server-side policy planned for M03. [Architecture](ARCHITECTURE.md#m023-customer-workspace) · [Platform access policy](PLATFORM_ADMINISTRATION.md#confirmed-permission-hierarchy)

## Dynamic customer navigation

The customer application must apply the same company entitlement, operational availability, configuration, and effective permission policy to sidebar items, Global Command Center, favorites, recent pages, Quick Create, and dashboard widgets. Keep responsibilities and effective permissions in view when selecting default dashboard widgets and navigation. Re-evaluate results, pins, and shortcuts after a company switch or access change.

M02 may prepare a local registry and labeled synthetic capability context to demonstrate different customer views. Production route, API, assistant, and mobile requests need independent server-side enforcement of the same access policy. Internal administrative search and actions belong to SumiTech Platform Admin's separately authorized application area. [Platform access requirements](PLATFORM_ADMINISTRATION.md#dynamic-customer-application)

## Global Command Center

### Confirmed capability and delivery

The Global Command Center is a core capability accessible from every application page. Provide both a visible entry point and the `Ctrl+K` and `Cmd+K` shortcuts. Support keyboard navigation and selection, categories, synonym and keyword matching, recent pages, frequently used actions, and clear empty states. Results must respect user permissions and strict tenant isolation. The provider architecture must support expansion.

| Stage | Search scope |
| --- | --- |
| M02 | Discover available local application pages and actions, including eligible Settings destinations, using a local source and clearly labeled shell examples. This stage uses local navigation and action data without backend dependencies or external AI services. |
| Later modules | Add authorized transport orders, vehicles and trailers, drivers and employees, customers and partners, invoices and expenses, documents and reports, and additional pages, actions, and settings as their modules become available. |

| Example query | Intended behavior |
| --- | --- |
| `Create order` | Open the eligible Create Order preview in M02.4. The order form belongs to M04. |
| `Accounting` | Find eligible Finance pages. Financial actions depend on later module delivery. |
| `Driver` | Suggest driver-related pages and, once connected, permitted driver records. |
| An order number | Open the matching authorized transport order. |
| A vehicle registration number | Open the matching authorized vehicle. |

### M02.4 local search

Open from the header or press `Ctrl+K` on Windows and Linux or `Cmd+K` on macOS. The shortcut leaves editable fields and other open dialogs and menus alone. Search receives focus. Arrow keys move through the results, Enter opens the selection, and Escape restores focus to the opener. Tab reaches the star for an eligible selected result and the close control. Opening a page moves focus into the destination's main region. Display preferences opens the existing dialog.

The palette reads canonical pages from the workspace registry, uses their parent paths for context and categories, and labels module pages as previews. It filters by synthetic entitlements, company settings, technical availability, and capabilities before ranking or counting. It checks the current workspace and capability again when opening a result. Open results use the new context after a workspace change. Browser-side checks describe the demo presentation. Server-side authorization and tenant isolation remain part of M03.

Search normalizes case, spacing, punctuation, and diacritics. Exact labels and synonyms rank ahead of prefixes, partial phrases, mixed-word matches, and keyword-only matches. Multi-word queries can match terms in a different order. Categories follow their strongest match, and registry order breaks score ties.

When direct search has zero matches, a single alphabetic word of at least four characters can match an eligible label, synonym, or keyword through common English singular forms and a bounded edit distance. An insertion, deletion, replacement, or adjacent-letter swap each counts as one edit. Two edits are allowed for words of at least seven letters that share a first letter. The fallback keeps the closest matches from the strongest field, with labels ahead of synonyms and keywords. For example, `drvier` finds Drivers, `vehcile` finds Vehicles, `acounting` finds eligible Finance destinations, and `xyz123` yields an empty result. Run the repeatable regression suite with `npm.cmd run test:command-search`.

| Try | Eligible result |
| --- | --- |
| `new load`, `new shipment` | Create Order preview |
| `unassigned`, `waiting orders` | Pending Orders |
| `active loads`, `delivered`, `canceled` | Assigned Orders, Completed Orders, Cancelled Orders respectively |
| `planning`, `GPS` | Dispatch Board, Live Tracking respectively |
| `trucks`, `equipment`, `service` | Vehicles, Fleet pages, Maintenance respectively |
| `staff`, `clients` | Employees, Customers respectively |
| `accounting`, `billing`, `costs`, `profit` | Finance pages, Invoices, Expenses, Profitability respectively |
| `paperwork`, `analytics` | Documents, Reports respectively |
| `preferences`, `theme` | Settings, Display preferences respectively |

An empty query shows up to four recent pages, three suggestions, and two quick actions with duplicates removed. Recent history stores at most six stable navigation IDs by demo operator and workspace. It validates stored data and filters invalid or unavailable IDs on read. History works in memory when browser storage is blocked. Search terms are ephemeral. [Search architecture](ARCHITECTURE.md#m024-local-command-search)

### Future provider boundary

The registry feeds the local page and action provider. Future module providers can return typed results with stable IDs, labels, categories, permitted summaries, and an authorized destination or action reference. Resolve tenant scope, effective permissions, and field-level permissions on the server before returning results. Authorize destinations and execution independently of result visibility. Apply the same restrictions to history, suggestions, counts, caches, and AI-assisted navigation. Keep distinct empty states for no matches and provider failure. [Security requirements](SECURITY.md)

## Future SumiTech AI Assistant

### Confirmed capability and safeguards

The assistant will work within the application to find information, navigate to relevant pages, and prepare or invoke authorized application actions. Future behavior must respect company boundaries and user permissions. Any data access or action execution must go through server-side authorization. Sensitive, destructive, financial, or externally visible actions require appropriate user confirmation before execution.

| Example request | Intended application behavior when supported |
| --- | --- |
| Open the transport order creation page. | Navigate to the authorized creation form. |
| Show me unpaid invoices. | Open or present permitted invoices using an unpaid filter. |
| Find available trucks in Slovenia. | Present eligible vehicles from authorized, available data. |
| Show orders that are running late. | Present orders the user can view using the module's definition of late. |
| Find drivers with expiring documents. | Present permitted drivers and relevant document alerts. |
| Prepare a weekly management report. | Prepare a report for review using authorized reporting data. |

M02 delivers the assistant interface and clearly identified synthetic demonstration states. External LLM integrations, paid AI services, live record search, and action execution are outside this scope.

### M02.7 assistant interaction

The eligible header icon opens a free-form conversation. When a navigation request identifies one eligible registry page, the assistant revalidates access and opens it in a new tab. The destination tab independently validates the destination and restores the corresponding synthetic company and user context. The original page, panel, and conversation stay open. When a browser blocks automatic opening, the assistant offers a new-tab link that rechecks access. Preserve the Command Center, its deterministic search and shortcuts, and existing navigation controls. [Assistant preview](AI_ASSISTANT.md#m027-preview)

Future actions present the exact target, affected values or recipients, and expected effect. Users can review and cancel where confirmation is required. Recheck scope and permissions on confirmation and immediately before execution. [Action integrity](AI_GOVERNANCE_AND_SECURITY.md#business-action-integrity)

## Pattern references

- Use the ability to discover actions by keyboard as a usability reference. [Linear command menu patterns](https://linear.app/now/invisible-details)
- Use grouped results and direct navigation from an exact identifier as search references. [Stripe Dashboard search](https://docs.stripe.com/dashboard/search)

SumiTech will use its own visual identity, labels, implementation, and workflow model.
