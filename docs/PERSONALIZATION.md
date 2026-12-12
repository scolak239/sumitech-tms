# Workspace personalization

The owner approved M02.6 personalization for the synthetic workspace and Dashboard. It uses the existing shell, design tokens, navigation registry, and company capabilities. [Final verification](DEVELOPMENT_LOG.md#m026-final-approval-and-synchronization)

## Favorites and Quick Create

Use the star beside a page breadcrumb to add or remove a favorite. The Command Center also offers a star for the selected eligible result and a Favorites group for an empty query. Favorites appear below Dashboard in the desktop sidebar and mobile drawer. The expanded sidebar has a disclosure and the collapsed rail opens a Favorites menu. Profile **Preferences → Manage Favorites** provides keyboard and touch controls to move favorites up or down. New favorites start at the end of the list.

Page pins use the registry's stable IDs and eligibility metadata. The visible list contains only destinations available to the active demo company. Unavailable favorites contribute no links, visible labels, tooltips, or counts. Navigation rechecks the resolved destination. [Navigation](NAVIGATION.md)

The header **Create** menu offers **Create Order** where the registry allows it and opens the existing labeled preview. The action registry is ready for future order, customer, partner, driver, employee, vehicle, trailer, invoice, expense, and document actions when their modules supply supported destinations or behaviors and access requirements.

## Dashboard layout and columns

**Customize Dashboard** shows eligible widgets in their saved order. Use the checkboxes and up/down buttons to see a layout preview, then save, cancel, or reset the draft to default. The default keeps all eligible widgets visible in the approved order. Order KPI Cards and Transport Orders remain full width. Eligible adjacent paired widgets share a row on wide screens. A single widget uses the available width. When all widgets are hidden, **Restore default layout** restores the widget choices and order.

The **Columns** action in Transport Orders lets a user hide or restore eligible fields. Order ID is always visible. Column settings preserve the existing order and responsive table scrolling. Resetting widgets and resetting columns are independent. Hiding Operational Alerts leaves the underlying alerts open, and the table can still show their count when the Alerts column is visible. [Dashboard reporting](DASHBOARD.md)

## Preference scope and entry

| Scope | Preferences |
| --- | --- |
| Browser-wide for the existing demo profile | Light, dark, and system theme, comfortable and compact density, and expanded or collapsed desktop sidebar. Existing storage keys and values are retained. |
| Demo workspace and demo user | Favorites and sidebar visibility, default landing destination, default reporting period, Recent presentation, widget order and visibility, and table column visibility. |
| Current Dashboard visit | The selected reporting period starts with the active workspace's preference, or Today by default. It stays selected during a company switch while Dashboard remains open. |

Profile **Preferences** applies personal control changes immediately. **Open workspace** on the development landing page uses the selected workspace's eligible landing destination and falls back to Dashboard. Explicit pages and deep links keep their requested destination. A switch keeps the current page if eligible in the new workspace and otherwise goes to Dashboard. Saving new defaults takes effect at the next applicable entry.

The Command Center and Preferences share the existing history of up to six unique recent destination IDs per workspace and demo user. The Command Center shows an eligible subset and omits duplicates already shown under Favorites. Hiding Recent affects presentation while visits continue to be recorded. **Clear recent pages** clears the current scope until subsequent navigation. The history contains page IDs.

Preferences lists the supported Command Center shortcuts. Use **Ctrl+K** on Windows or Linux or **Cmd+K** on macOS, arrow keys to select a result, **Enter** to open and **Escape** to close. Reordering controls also work with standard button keyboard and touch interactions.

## Storage and authorization

Assistant conversation state is separate from browser-local display and navigation preferences. It lives in memory under the active demo company and user scope. The existing Command Center history continues to contain eligible page IDs. [Assistant preview](AI_ASSISTANT.md#m027-preview)

Versioned browser-local storage holds stable IDs, ordering, and presentation choices. For a missing, invalid, or unsupported payload, use defaults. Deduplicate known IDs, discard removed entries, and append new widgets in registry order with default visibility. The same browser preference utility backs the shell and existing recent history and provides an in-memory fallback when writes are blocked. Values in memory last for the current page session.

On page load, unsupported stored theme values fall back to System, and unsupported density values fall back to Comfortable. Supported appearance values retain their existing storage keys and scope.

Compute availability from the demo company's effective capabilities before using any preference. Widget and column configuration use the same Dashboard access result as presentation. The browser data and capability checks demonstrate the experience using synthetic records. M03 establishes authenticated account storage, company membership and tenant scoping, and server-side authorization. A future authenticated workspace entry can resolve an account preference after checking current access. [Architecture](ARCHITECTURE.md#m026-personalization) · [Security](SECURITY.md)

## Future Saved Views and regional preferences

M04 will plan real order table Saved Views. A view can carry a stable ID, name, owning module, visible column IDs and order, sort and filter settings, density, owner, personal or shared visibility, and default selection. Example views include My Active Orders, Today's Pickups, Today's Deliveries, Missing POD, Late Orders, Unassigned Orders, and Split Orders. Shared views require tenant scoping, authorized ownership and sharing, and field-level checks at load and execution. The Dashboard's typed column choices provide the initial presentation structure.

Future account preferences will address language, user time zone, date and time formats, distance and speed units, and number formatting. M02.6 exposes only supported controls. Dashboard appointment calculations, report periods, and company currency semantics follow M02.5. The owner reported passing the M02.8 review of Preferences labels and selected values and the Customize Dashboard dialog and controls. [Owner accessibility verification](M02_QA_REPORT.md#accessibility-owner-verification)
