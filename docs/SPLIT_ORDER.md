# Split Order and relay transport

## Confirmed owner requirements

A split creates connected operational legs within the same commercial shipment. Freight may be handed off at an intermediate yard, terminal, customer facility, or truck stop. Support multiple consecutive splits and let users navigate from each leg to the original shipment and related legs. Preserve the original pickup and final delivery, transport customer, parent billing record, customer and commercial shipment references, cargo and instructions, agreed commercial terms, and complete operational history.

Keep the original transport customer, Bill To Customer, pickup customer or facility, delivery customer or facility, and intermediate split or handover location distinct. Selecting a handover customer determines the operational location and preserves the commercial parties.

## Split Order workflow

Plan **Split Order** in order lists and order details. Gate it by lifecycle, effective permissions, and business validation. The dialog or side panel shows the original order reference and route and supports these inputs and steps.

- Select a split location and an existing customer by name or customer number, then select an existing facility or address. Support creating a customer in context while preserving the split form. Automatically generate a unique tenant-scoped customer number and select the saved customer.
- Enter the split address, planned date and time, trailer handling, handover notes, and Partial POD requirements. Optionally assign the next-leg driver and truck or choose Assign Later.
- Show inherited cargo, Billing Information, and a preview of the resulting legs. Require explicit confirmation before saving.

The M07 customer and facility capability supplies canonical customer creation and lookup. Interim order and dispatch work should use the approved dependency boundary. [Delivery sequence](ROADMAP.md#operational-delivery-dependencies)

### Billing Information

The child inherits the original transport customer, original Bill To Customer, original commercial shipment reference, original agreed rate as a shipment-level commercial reference, BOL, pieces, weight, and relevant cargo details. Show the current Bill To Customer and customer number, the original agreed shipment rate, and the proposed child order Bill To Customer.

- **Keep original Bill To Customer** is the default.
- **Select different Bill To Customer for the child order** requires appropriate server-side permission. Allow lookup of existing tenant customers by name or customer number. Plan in-context customer creation where appropriate under M07 with its own permission, retaining the Split Order form state and returning the saved customer for selection.

Preserve the original transport customer, parent billing record, and original agreed shipment rate when saving the split or applying a child billing override. The inherited rate is a commercial reference. Any leg-level billable allocation requires separate authorization. Updating the child billing customer alone leaves revenue, charges, and invoices unchanged. Require explicit financial allocation and validation when different customers will be billed for different portions of the transport. M08 finalizes allocation and invoice rules.

Audit every billing customer override and subsequent authorized financial change, including the previous and new values and related child, parent, and shipment references. Restrict access to customer and rate details by effective permissions. [Audit trail](AUDIT_TRAIL.md#business-record-history)

## Trailer handling and physical handover

| Handling | Requirements |
| --- | --- |
| Drop Trailer | The trailer detaches and remains at the split location. Preserve cargo association and reservation for the continuation leg. A loaded dropped trailer stays unavailable to unrelated work. Update location and connection only after confirming the physical handover or unhook event. |
| Keep Trailer | Preserve the Truck–Trailer relationship. Support changing driver while the truck and trailer remain connected. Prevent conflicting assignments and contradictory equipment state. |

Keep physical equipment state, cargo state, connection state, reservation, and availability separate. Release the first-leg driver and truck when appropriate and consider other assignments and restrictions when deriving availability.

Confirm physical arrival and departure at each stop, freight handover, trailer unhook, and completion independently of split planning. Record the cargo outcome as unloaded, remaining with the vehicle, or handed over in a loaded trailer. The first truck can be **Departed Empty** while the trailer holds cargo for an open continuation leg. Prevent continuation dispatch or pickup confirmation when required handover conditions are unmet. M04 and M05 will finalize dependency, cancellation, correction, and exception rules, especially after handover or continuation dispatch. [Delivery actions](ORDER_LIFECYCLE.md#planned-delivery-actions)

## Parent, child, and shipment integrity

For example, synthetic order `TMS-1042` carries BOL `BOL-2026-8842`, 24 pallets and 18,500 kg, from Graz, Austria to Zagreb, Croatia. A split in Sevnica, Slovenia gives `TMS-1042` an operational route from Graz to Sevnica. The new child `TMS-1043` runs from Sevnica to Zagreb and can remain **Pending Assignment** until its resources are assigned. Preserve the original Graz-to-Zagreb route independently on the commercial shipment. An authorized change to the child's Bill To Customer keeps the original transport customer and rate reference, with any leg billing subject to separate allocation.

The first leg keeps its actual events and history. Give the continuation a unique order ID, persistent parent and original shipment identifiers, and a stable leg sequence. Carry forward relevant BOL, pieces, weight, commodity, cargo references, shipment instructions, and cargo documents. Arrival, departure, final POD, and earlier driver completion events stay with their originating leg. The continuation has separate assignment, dispatch, ETA, stops, lifecycle, documents, and audit history. Preserve trailer reservation where appropriate and allow pending assignment. Require route continuity and reject cyclic relationships.

Plan a shipment timeline with the entire journey, including leg assignments, handovers, alerts, and document history. Count the shipment-level cargo and commercial amounts once. Capture operating costs by leg. M08 will define any explicit revenue allocation, invoice treatment, detention charges, and the distinction between shipment-level and leg-level analytics. Multiple legs must not duplicate revenue, invoice amounts, customer charges, or cargo totals.

## Partial POD and Final POD

Record an intermediate Partial POD or relay handover confirmation. Candidate fields are shipment, order and leg references, driver, truck, trailer, BOL, pieces, weight, optional seal number, handover location, actual date and time, cargo condition, notes, signature, and optional photos. Let the next driver confirm trailer and cargo pickup.

The final delivery leg requires final POD and appropriate driver and recipient confirmation. Partial POD documents an intermediate handover. Missing required POD raises an operational alert while an actual departure can still be recorded. The commercial shipment stays active until applicable cargo, document, stop, and shipment completion conditions are satisfied. M09 covers document handling. M12 covers the driver app capture and confirmations. [Delivery sequence](ROADMAP.md#operational-delivery-dependencies)

## Proposed transactional implementation boundary

Use an atomic split or an equivalently reliable transactional mechanism. Plan duplicate-submission protection and safe retry. Preserve tenant isolation, permissions, backup, recovery, soft deletion, and critical audit integrity. Audit the split and original and resulting routes, parent and child IDs, original shipment reference, split location and customer, actor, recording time, actual event time where applicable, source, stop, relevant notes, trailer handling, resource reassignment, handover confirmations, Partial POD, Final POD, billing overrides, and later leg changes. Verify safe cancellation and correction rules with the owner before enabling live workflows. [Audit trail](AUDIT_TRAIL.md) · [Data protection and recovery](DATA_PROTECTION.md)
