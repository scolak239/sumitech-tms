# ETA and operational alerts

## Confirmed owner requirements

Dispatchers must be able to update ETA from the driver's reported current location and estimated average speed for the individual order. Manual ETA must be useful without GPS. Keep each stop's schedule, ETA, actual arrival, and actual departure distinct. A pickup departure and commencement of transit are separate events with their own actual and recording times. Use the actual arrival at the applicable stop for confirmed lateness. [Order lifecycle](ORDER_LIFECYCLE.md)

Alerts are independent of the primary lifecycle. An order can have several alerts. Distinguish predicted pickup or delivery delays from confirmed late pickups or deliveries. Support Needs Attention as an actionable warning alongside informational and critical severity. Alerts can cover an ETA update, missing order information, missing resource assignment, driver confirmation, missing documents, or stale location information. Plan appointment windows and company-specific warning thresholds. [Operational dashboard](DASHBOARD.md)

If required POD is missing, raise an operational alert and allow the user to record a physical departure that has already occurred. A truck can be **Departed Empty** while an intermediate Partial POD, remaining cargo movement, or shipment closeout is still pending. [Delivery actions](ORDER_LIFECYCLE.md#planned-delivery-actions)

## Planned Update ETA workflow

Provide a permission- and status-aware **Update ETA** action in order lists and order details. The dispatcher selects an applicable pickup or delivery stop and enters the current city, postal code, address, or coordinates, with the time when the location was observed. Where an approved routing capability is available, calculate remaining road distance to the chosen stop. Provide an explicit manual remaining road distance fallback. Straight-line distance must never be substituted silently.

Accept estimated average speed, optional breaks and delays, and direct manual ETA entry. Show calculated travel time and the ETA preview before confirmation. Use full timestamps with relevant time zones. The baseline uses consistent distance, speed, and time units.

```text
ETA = location observation timestamp + remaining road distance / estimated average speed + additional breaks and delays
```

Estimated average speed serves planning purposes. Support company defaults, optional vehicle defaults, and per-order overrides. An override belongs to the individual order and leaves other orders' settings intact. Store estimate source, calculation method, freshness and update actor. ETA edits preserve scheduled appointments and actual arrival records. Audit every saved ETA change. [Audit trail](AUDIT_TRAIL.md#business-record-history)

Decide input validation, threshold policies, and exception handling during implementation. M04 supplies the manual ETA fields and stop model. M05 supplies the manual location workflow and evaluates routing options for truck restrictions, licensing, costs, and provider limits. Any provider integration needs separate approval. GPS and telematics in M10 can supply automatic location and advanced estimates. [Delivery sequence](ROADMAP.md#operational-delivery-dependencies)

## M02.5 presentation choices

The table distinguishes Pickup ETA, Delivery ETA, and actual arrival by name. The fixtures use exact appointments with zero tolerance. A fresh estimate equal to the appointment is **On time**. A fresh estimate of 12:05 for a 12:00 appointment is **5 min late**. Differences use whole elapsed days, hours, and minutes as applicable, with a nonzero difference under one minute shown as **<1 min**. For example, 90 minutes appears as **1h 30min** and 1,530 minutes as **1d 1h 30min**, with **early** or **late** added from the exact comparison. Appointment windows are planned for later work.

The demo marks estimates more than 90 minutes old as stale and displays their last estimated time with a stale label. Freshness and differences from the appointment are independent of alert severity and future alert thresholds. The alert widget shows scoped descriptions that explain the reason for an alert, plus order references, severity, and permitted links. Alert automation, updates, acknowledgement, and resolution follow M05.

Manual ETA and its operational alerts use order access. Live Tracking access gates GPS-specific content, such as a stale GPS location alert, separately. Other alerts retain their applicable dispatch, equipment, or document access requirements.

The dashboard uses the first stop awaiting arrival for ETA. A delivery ETA may appear in **Departed from Pickup** before onward transit starts. After an intermediate delivery, later stops can still supply an ETA or an unknown estimate. A delivery ETA is a planning estimate. Future elapsed transport and dwell reporting use actual events, and verified driving time and driver hours require independent evidence.
