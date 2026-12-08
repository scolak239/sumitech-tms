# Navigation and command discovery

## Confirmed navigation requirements

Keep application navigation consistent, quick to scan, and expandable as modules are delivered. Make frequent destinations available through favorites, global search, or shortcuts. Target one or two navigation interactions for common operational workflows wherever practical. Make unavailable capabilities clear in design demonstrations, and expose available routes and actions in the working shell. [UX principles](UX_PRINCIPLES.md)

## Proposed sidebar

Use a collapsible sidebar with labeled module groups. Show the current destination and expand its group when useful. Compact navigation should retain accessible names and let people reveal full labels. On narrow screens, consider a keyboard-accessible drawer that provides the same destinations and returns focus to its trigger when dismissed.

The structure below is a design proposal for the product over time. Availability follows module delivery and access permissions.

| Sidebar item or group | Proposed destinations |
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

The owner approved **Business Partners** as the starting group label, with **Customers**, **Partners**, and **Contacts** as its child destinations. The owner also confirmed **Manage Orders** within **Operations**. The remaining sidebar arrangement decisions are proposals.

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
| `Create order` | Open the transport order creation page when available and authorized. Selecting the result opens the form for user input. |
| `Accounting` | Suggest relevant financial pages and actions as they become available. |
| `Driver` | Suggest driver-related pages and, once connected, permitted driver records. |
| An order number | Open the matching authorized transport order. |
| A vehicle registration number | Open the matching authorized vehicle. |

### Proposed interaction and provider model

- Open with focus in search. Support arrow keys to move through results, Enter to select, and Escape to close and restore focus. Provide a visible shortcut hint and verify operation where the browser or assistive technology uses the same keys.
- Use groups such as Pages, Actions, and later Records grouped by module. With an empty query, surface eligible recent pages and frequently used actions. Distinguish an empty history, no matches, and a later provider failure using clear messages.
- Propose a local registry with labels, categories, keywords, synonyms, destinations, and availability. Prefer exact labels and identifiers where applicable, then test keyword and synonym ranking. Shared presentation and matching rules should make adding a provider predictable.
- Later record providers should resolve tenant scope and permissions on the server before searching and returning results. Apply authorization to destinations and execution independently of result visibility. Scope future history, suggestions, counts, and caches so they cannot reveal records across tenants or to unauthorized users. [Security requirements](SECURITY.md)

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

### Proposed assistant interaction

Consider a shell panel with example prompts and clearly labeled demonstration responses. In a later implementation, resolve requests against approved application actions and present the proposed target, relevant amounts or recipients, and expected effect where applicable. Let the user review and cancel before executing consequential actions. Recheck permissions and tenant context on the server when an action is confirmed.

## Pattern references

- Use the ability to discover actions by keyboard as a usability reference. [Linear command menu patterns](https://linear.app/now/invisible-details)
- Use grouped results and direct navigation from an exact identifier as search references. [Stripe Dashboard search](https://docs.stripe.com/dashboard/search)

SumiTech will use its own visual identity, labels, implementation, and workflow model.
