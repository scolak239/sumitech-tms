# Order lifecycle and operational events

## Confirmed operational statuses

Separate resource assignment from sending dispatch instructions. Plan orders weeks or months in advance, with future bulk creation and imports. Use shared order data and canonical filtered views. Support quick assignment and reassignment with validation for availability, conflicts, equipment compatibility, maintenance restrictions, and compliance. Associate orders with a driver, vehicle, applicable trailer, and responsible dispatcher. [Order management requirements](REQUIREMENTS.md#order-management-dispatch-and-dashboard)

| Status | Meaning |
| --- | --- |
| Pending Assignment | An operational order is awaiting some or all required resource assignments. |
| In Route | The required driver, truck, and trailer where applicable have been assigned. Physical movement requires its own evidence. |
| Arrived at Pickup | Actual arrival has been recorded at the applicable pickup stop. |
| Departed from Pickup | Physical departure has been recorded at the pickup stop. Commencement of transit still awaits confirmation. |
| In Transit | Commencement of transit has been recorded. |
| Arrived at Delivery | Actual arrival has been recorded at the applicable delivery stop. Unloading, final delivery confirmation, and completion have their own requirements. |
| Departed from Delivery | Physical departure has been recorded at the delivery stop. The order can remain active for remaining stops or closeout. |
| Departed Empty | The departing truck is confirmed to carry no cargo. Freight can remain at the stop in a loaded trailer awaiting the next leg. |

Retain **Completed** and **Cancelled** as order management outcomes. Drafts remain outside the operational queue. **Assigned Orders** is the navigation view for assigned and active orders, including orders waiting for closeout. Track alerts independently. Dispatch instructions, driver acceptance, and loading may each be recorded as events or confirmations outside the primary lifecycle. [Operational dashboard](DASHBOARD.md)

Support repeated pickup or delivery arrivals and departures across multiple stops, with events linked to the applicable stop. Each leg has its own lifecycle, and shipment completion comes from the applicable cargo, document, stop, and shipment requirements across the legs. Finalize transition eligibility, cancellation, correction, and exceptions in M04 and M05. [Relay and split order requirements](SPLIT_ORDER.md)

## Planned pickup actions

| Action | Event and result |
| --- | --- |
| Arrive at Pickup | Record the actual arrival at the selected pickup stop and set **Arrived at Pickup**. |
| Depart Only | Record actual departure at the selected pickup stop and set **Departed from Pickup**. This covers a driver who has loaded and left the facility and will start onward transport later. |
| Depart & In Transit | Record both actual pickup departure and commencement of transit as distinct events. Set **In Transit** directly. |
| Start Transit | Record actual commencement of transit after a prior **Depart Only** and set **In Transit**. Preserve the earlier departure event. |

For example, a driver leaves the pickup facility at 09:35 and waits nearby. The dispatcher enters the update at 09:45, with 09:35 as the actual departure. When the driver resumes onward transport at 10:15, record transit commencement separately at 10:15.

## Planned delivery actions

**Arrive at Delivery** records actual arrival at the selected delivery stop. Capture unloading, final delivery confirmation, and order completion independently.

**Depart from Delivery** records the actual departure date and time after explicit confirmation. The workflow offers POD upload or receipt confirmation, optional driver or dispatcher notes, and **Keep Trailer** or **Drop Trailer** when a trailer applies. **Keep Trailer** preserves the truck–trailer connection. **Drop Trailer** records the confirmed unhook event and the trailer location.

Capture whether cargo was unloaded, remains with the vehicle, or was handed over in a loaded trailer. Record **Departed Empty** when the truck leaves without cargo. Keep a loaded dropped trailer unavailable to unrelated shipments and preserve its reservation where applicable. Intermediate departures and handovers can leave later stops and legs open.

Allow recording a physical departure that has already occurred when required POD is missing, and raise a separate operational alert for the missing POD. Evaluate cargo outcome, applicable documents, required stops, and the original shipment and leg requirements before final completion. [ETA and alerts](ETA_AND_ALERTS.md) · [Trailer handling and handover](SPLIT_ORDER.md#trailer-handling-and-physical-handover)

## Operational history and future reporting

Record resource assignment, reassignment and unassignment, instructions sent, pickup and delivery arrivals and departures, transit commencement, empty departure, trailer hook and unhook, trailer location changes, cargo handover, Partial and Final POD receipt, Bill To Customer changes, and order completion. Keep actual event time and recording time separate and retain actor, source, applicable stop, and relevant notes. Preserve schedules and estimates independently of actual timestamps. Audit saved ETA changes and other critical mutations. [Audit trail](AUDIT_TRAIL.md#business-record-history)

Plan pickup and delivery dwell from each stop's actual arrival and departure. Plan elapsed transport time, delays, and detention from the applicable events and reporting rules. Driver hours and verified driving time require their own evidence independent of elapsed transit time.

## Future configurable order tables and actions

Plan permission-aware visibility, ordering, saved views, filters, sorting, and bulk operations. Planned columns include the following.

| Area | Columns |
| --- | --- |
| References | Order ID, parent order reference, original shipment reference, customer, customer reference |
| Pickup | Location, scheduled appointment, Pickup ETA, actual arrival, actual departure |
| Delivery | Location, scheduled appointment, Delivery ETA, actual arrival, actual departure |
| Resources | Driver, truck, trailer, equipment type, dispatcher |
| Tracking and cargo | Current location, route distance, remaining road distance, estimated average speed, BOL, pieces, weight |
| Operational state | Lifecycle status, alerts, ETA source, created by, last updated |
| Authorized financial information | Rate, profit, and other permitted amounts |

Plan action visibility and validity against effective permissions and current operational state. Alongside the pickup and delivery actions, plan Edit Order, Update ETA, Update Location, Assign or Change Resources, Dispatch to Driver, Split Order, Upload Documents, Add Alert, View History, Duplicate Order, and Cancel Order. Protected reads and mutations require server-side enforcement. Business actions follow their approved modules. [Delivery sequence](ROADMAP.md#operational-delivery-dependencies)
