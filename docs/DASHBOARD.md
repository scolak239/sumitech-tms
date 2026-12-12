# Operational dashboard

## Confirmed purpose and scope

Use the dashboard as the daily dispatch overview. Prioritize order status, appointments, ETA, alerts, upcoming stops, and resource availability. Show financial summaries and recent activity only when authorized. Preserve the shared workspace, navigation registry, display preferences, and light, dark, and system themes.

M02.5 uses synthetic data. Each demo company has one fixture set for orders, stops, ETA, resources, alerts, activity events, and posted finance amounts. The dashboard calculates its cards, table, and visualization from that set. Actual workflows follow later milestones. [Delivery sequence](ROADMAP.md#operational-delivery-dependencies)

## M02.5 reporting choices

The demonstration snapshot is **8 December 2026 at 10:00 CET**, in `Europe/Ljubljana`. Today uses the local calendar day. This Week runs Monday to Sunday. This Month is the local calendar month. Period calculations use inclusive starts and exclusive ends. The selected period remains in the dashboard when switching demo companies. A new visit starts with the active workspace's preferred reporting period, or Today by default. [Personalization](PERSONALIZATION.md#preference-scope-and-entry)

| Widget | Definition |
| --- | --- |
| Pending Orders | Orders in **Pending Assignment**, including future shipments. Drafts sit outside the current backlog. This count spans reporting periods. |
| Assigned Orders | Assigned and active orders in any of the seven stages from In Route to Departed Empty, including orders awaiting remaining stops, documents, or closeout. Older active work remains in this count. |
| Completed Orders | Orders whose completion timestamp falls in the selected period. |
| Cancelled Orders | Orders whose cancellation timestamp falls in the selected period. |
| Transport Orders | Current backlog plus completed and cancelled orders in the selected period. Eligible order IDs and KPI labels link to their corresponding registry views. |
| Operational Alerts | Severity-ordered alerts for visible table orders, with concise reasons and context links to eligible modules. An order may have several alerts. |
| Upcoming pickups and deliveries | Future scheduled stops on open orders in the selected period, excluding stops with actual arrival. |
| Vehicle, trailer, and driver availability | Current resource snapshots. Assigned means committed to an open order, including a trailer reserved to continue a shipment. An unavailable resource is blocked in the fixture. The rest are available. These counts are independent of the selected period. |
| Transport activity | Scheduled pickups and deliveries by reporting interval, with a labeled Pickup and Delivery legend and a count for each. Draft and cancelled orders are excluded. The visualization includes historical scheduled appointments within the selected period. |
| Financial summary | Synthetic posted revenue and transport costs for the selected period. Gross profit is revenue less transport costs. |
| Recent operational activity | Scoped synthetic events recorded in the selected period, newest recording first. Each entry shows its user or system actor, action, order reference, and recording time. Physical events can also show the actual time. |

## Order table and capability boundaries

The table shows Order ID, Customer, Pickup / Delivery route and appointment times, Driver, Truck, Trailer, Next-stop ETA, Status, and Alerts. An absent assignment reads **Unassigned**. Equipment that operates without a trailer reads **Not required**. The first unarrived stop supplies the next-stop ETA. Once all stops have arrived, the table shows the last actual arrival. Fresh ETA differences use compact elapsed units such as **5 min late**, **21h 40min late**, or **1d 1h 30min early**. [ETA and alert interpretation](ETA_AND_ALERTS.md)

Apply the registry's synthetic entitlements, company configuration, availability, and capabilities before projecting dashboard data. Order access gates the overview. The Truck, Trailer, and Driver columns and their snapshots require their respective route capabilities. Alert and activity scopes gate their text, count contributions, and links. Financial summaries require both Finance and a dedicated display capability. Recent activity requires a separate display capability. Rendering waits for the selected workspace before exposing data. The browser only demonstrates visibility rules. Production server-side enforcement follows M03. [Security and privacy](SECURITY.md)

| Demo workspace | Dashboard access examples |
| --- | --- |
| Demo Transport | Order, equipment, and driver information, finance summary, and recent activity. |
| Demo Logistics | Operational data and recent activity, including manual ETA and its alerts without Live Tracking. Finance and GPS-specific alerts are unavailable. |
| Demo Freight | Order and driver information. Truck and trailer values, fleet summaries, Finance, and recent activity require capabilities missing from this context. |

At narrow widths KPI cards form two rows and the order table scrolls within its labeled region. Lifecycle status and alert severity have separate indicators. The reporting selector and navigation work by keyboard. The owner reported passing the M02.8 review of Dashboard cards, values and table headings. [Owner accessibility verification](M02_QA_REPORT.md#accessibility-owner-verification)

## M02.6 presentation preferences

Customize Dashboard uses the typed widget registry to preview, reorder, show, and hide eligible widgets. The default retains the approved layout and Operational Alerts. Transport Orders keeps Order ID visible and offers a separate reset for its optional columns. Preferences are local to the demo user and workspace. Hiding an alert surface leaves alert state and calculations intact. [Dashboard layout and columns](PERSONALIZATION.md#dashboard-layout-and-columns)

## Synthetic lifecycle examples

| Workspace and order | What to review |
| --- | --- |
| Demo Transport · DT-1042 and DT-1045 | Both show **In Route** after required assignment. DT-1042 has a 12:05 pickup ETA for a 12:00 appointment and shows **5 min late**. Its dispatch appears in Recent operational activity. |
| Demo Transport · DT-1046 and DT-1043 | DT-1046 shows **Departed from Pickup** at 09:35 with a 09:45 recording time. DT-1043 shows **In Transit**. **This Month** includes its separate pickup departure and transit events. |
| Demo Transport · DT-1051 | **Departed Empty** after a loaded trailer handover in Ljubljana, with an independent warning for missing required Partial POD. **This Week** shows the next delivery in Celje. The order remains in Assigned Orders. |
| Demo Logistics · DL-2073 | **Arrived at Pickup**, with the next ETA referring to delivery. |
| Demo Freight · DF-3012 and DF-3013 | **Arrived at Delivery** and **Departed from Delivery** both remain active. |
