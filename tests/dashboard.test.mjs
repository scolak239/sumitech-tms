import assert from "node:assert/strict";
import { test } from "node:test";
import { formatDurationMinutes } from "../.cache/dashboard-tests/dashboard/format-duration.js";
import { dashboardFixtures, emptyDashboard } from "../.cache/dashboard-tests/dashboard/fixtures.js";
import { dashboardAccess, deriveDashboard, lifecycleLabels, orderGroup, periodBounds, presentEta } from "../.cache/dashboard-tests/dashboard/model.js";
import { getDemoWorkspace } from "../.cache/dashboard-tests/workspace/demo-workspaces.js";

const transport = getDemoWorkspace("transport");
const fixtures = dashboardFixtures(transport.id);
const project = (id, period = "today") => deriveDashboard(dashboardFixtures(id), dashboardAccess(getDemoWorkspace(id)), period);
const find = (id) => fixtures.orders.find((order) => order.id === id);

test("owner lifecycle labels map active states to Assigned Orders and exclude drafts", () => {
  const active = {
    "in-route": "In Route",
    "arrived-at-pickup": "Arrived at Pickup",
    "departed-from-pickup": "Departed from Pickup",
    "in-transit": "In Transit",
    "arrived-at-delivery": "Arrived at Delivery",
    "departed-from-delivery": "Departed from Delivery",
    "departed-empty": "Departed Empty",
  };
  assert.deepEqual(lifecycleLabels, { draft: "Draft", pending: "Pending Assignment", ...active, completed: "Completed", cancelled: "Cancelled" });
  assert.equal(orderGroup("draft"), undefined);
  for (const status of Object.keys(active)) assert.equal(orderGroup(status), "assigned");
  for (const status of ["pending", "completed", "cancelled"]) assert.equal(orderGroup(status), status);
});

test("In Route covers assigned orders with or without dispatch instructions", () => {
  const { rows, activity, orderLinks } = project("transport");
  for (const id of ["DT-1042", "DT-1045"]) {
    const row = rows.find((row) => row.id === id);
    assert.equal(row.lifecycle, "in-route");
    assert.equal(row.href, orderLinks.assigned);
    assert.ok(find(id).stops.every(({ arrivedAt, departedAt }) => !arrivedAt && !departedAt));
    assert.ok(activity.some(({ orderId, description }) => orderId === id && description === "Resources assigned"));
  }
  assert.deepEqual(activity.filter(({ description }) => description === "Dispatch instructions sent").map(({ orderId }) => orderId), ["DT-1042"]);
});

test("Depart Only leaves an active pickup departure and combined departure records both events", () => {
  const { rows, activity, orderLinks } = project("transport", "month");
  const departed = rows.find(({ id }) => id === "DT-1046");
  assert.equal(departed.lifecycle, "departed-from-pickup");
  assert.equal(departed.href, orderLinks.assigned);
  const pickupEvents = activity.filter(({ orderId }) => orderId === departed.id);
  assert.deepEqual(pickupEvents.map(({ description, actualAt, recordedAt }) => [description, actualAt, recordedAt]), [
    ["Departed from pickup in Maribor", find(departed.id).stops[0].departedAt, "2026-12-08T09:45:00+01:00"],
  ]);
  assert.notEqual(pickupEvents[0].actualAt, pickupEvents[0].recordedAt);

  const inTransit = rows.find(({ id }) => id === "DT-1043");
  assert.equal(inTransit.lifecycle, "in-transit");
  const combined = activity.filter(({ orderId, actualAt }) => orderId === inTransit.id && actualAt);
  assert.deepEqual(combined.map(({ description }) => description).sort(), ["Departed from pickup in Koper", "Transit started"]);
  assert.equal(new Set(combined.map(({ id }) => id)).size, 2);
  assert.ok(combined.every(({ actualAt }) => actualAt === find(inTransit.id).stops[0].departedAt));
});

test("stop arrival and delivery departure can both remain active", () => {
  const logistics = project("logistics");
  const atPickup = logistics.rows.find(({ id }) => id === "DL-2073");
  assert.equal(atPickup.lifecycle, "arrived-at-pickup");
  assert.equal(atPickup.href, logistics.orderLinks.assigned);
  assert.equal(atPickup.eta.kind, "delivery");

  const freight = project("freight");
  const arrived = freight.rows.find(({ id }) => id === "DF-3012");
  const departed = freight.rows.find(({ id }) => id === "DF-3013");
  assert.equal(arrived.lifecycle, "arrived-at-delivery");
  assert.equal(departed.lifecycle, "departed-from-delivery");
  assert.equal(arrived.href, freight.orderLinks.assigned);
  assert.equal(departed.href, freight.orderLinks.assigned);
  assert.equal(arrived.eta.state, "arrived");
  assert.equal(departed.eta.state, "arrived");
  assert.equal(freight.counts.completed, 0);
});

test("intermediate empty departure with missing POD keeps the next delivery and no posted revenue", () => {
  const dashboard = project("transport", "week");
  const row = dashboard.rows.find(({ id }) => id === "DT-1051");
  assert.equal(row.lifecycle, "departed-empty");
  assert.equal(row.href, dashboard.orderLinks.assigned);
  assert.deepEqual(row.eta, { kind: "delivery", state: "unknown" });
  assert.deepEqual(dashboard.upcoming.filter(({ orderId }) => orderId === row.id).map(({ place }) => place), ["Celje"]);
  assert.ok(row.alerts.some(({ description, severity }) => description === "Missing required Partial POD" && severity === "attention"));
  assert.ok(dashboard.activity.some(({ orderId, description }) => orderId === row.id && description === "Truck departed empty from Ljubljana"));
  assert.ok(fixtures.ledger.every(({ orderId }) => orderId !== row.id));

  const restricted = { ...transport, capabilities: transport.capabilities.filter((capability) => capability !== "documents.view") };
  const scoped = deriveDashboard(fixtures, dashboardAccess(restricted), "today");
  assert.equal(scoped.rows.find(({ id }) => id === row.id).lifecycle, "departed-empty");
  assert.ok(scoped.alerts.every(({ description }) => description !== "Missing required Partial POD"));
});

test("activity uses its recording date for period selection and retains the actual event date", () => {
  const departure = fixtures.activity.find(({ orderId }) => orderId === "DT-1046");
  const event = { ...departure, actualAt: "2026-12-07T23:40:00+01:00", recordedAt: "2026-12-08T07:45:00+01:00" };
  const { activity } = deriveDashboard({ ...fixtures, activity: [event] }, dashboardAccess(transport), "today");
  assert.deepEqual(activity.map(({ id, actualAt, recordedAt }) => [id, actualAt, recordedAt]), [[event.id, event.actualAt, event.recordedAt]]);
});

test("recent activity attributes user and system events and respects the event scope", () => {
  const { activity } = project("transport");
  assert.deepEqual(activity.find(({ id }) => id === "dt-e2").actor, { kind: "user", name: "Alex Morgan" });
  assert.deepEqual(activity.find(({ id }) => id === "dt-e13").actor, { kind: "system", name: "Operational alerts" });
  assert.ok(activity.every(({ actor }) => actor.name && ["user", "system"].includes(actor.kind)));

  const restricted = { ...transport, capabilities: transport.capabilities.filter((capability) => capability !== "dispatch.view") };
  const scoped = deriveDashboard(fixtures, dashboardAccess(restricted), "today");
  assert.ok(scoped.activity.every(({ id }) => id !== "dt-e2"));
  assert.ok(scoped.activity.some(({ id }) => id === "dt-e13"));
});

test("Today, Monday-based week, and calendar month use inclusive start and exclusive end", () => {
  assert.deepEqual(periodBounds("today"), { start: "2026-12-08", end: "2026-12-09" });
  assert.deepEqual(periodBounds("week"), { start: "2026-12-07", end: "2026-12-14" });
  assert.deepEqual(periodBounds("month"), { start: "2026-12-01", end: "2027-01-01" });
  const midnight = {
    ...emptyDashboard,
    orders: [
      { ...find("DT-1047"), id: "first", completedAt: "2026-12-07T23:00:00Z" },
      { ...find("DT-1047"), id: "second", completedAt: "2026-12-08T23:00:00Z" },
    ],
  };
  assert.deepEqual(deriveDashboard(midnight, dashboardAccess(transport), "today").rows.map(({ id }) => id), ["first"]);
});

test("KPIs filter completion and cancellation but retain future pending and older active orders", () => {
  assert.deepEqual(project("transport").counts, { pending: 2, assigned: 5, completed: 1, cancelled: 1 });
  assert.deepEqual(project("transport", "week").counts, { pending: 2, assigned: 5, completed: 2, cancelled: 1 });
  assert.deepEqual(project("transport", "month").counts, { pending: 2, assigned: 5, completed: 3, cancelled: 2 });
  const dashboard = project("transport");
  assert.ok(dashboard.rows.some(({ id }) => id === "DT-1052"));
  assert.ok(dashboard.rows.some(({ id }) => id === "DT-1043"));
  assert.ok(dashboard.rows.every(({ id }) => !["DT-1048", "DT-1050", "DT-1053"].includes(id)));
});

test("workspace data stays separate and an unknown fixture key is empty", () => {
  for (const [workspace, prefix] of [["transport", "DT-"], ["logistics", "DL-"], ["freight", "DF-"]]) {
    const projection = project(workspace);
    assert.ok(projection.rows.length > 0);
    assert.ok(projection.rows.every(({ id }) => id.startsWith(prefix)));
    assert.ok(projection.alerts.every(({ orderId }) => orderId.startsWith(prefix)));
  }
  assert.equal(dashboardFixtures("toString"), emptyDashboard);
});

test("widget availability follows the effective capabilities and omits hidden fields", () => {
  const freight = project("freight");
  assert.deepEqual(freight.visibleKinds, ["driver"]);
  assert.deepEqual(freight.resources.map(({ kind }) => kind), ["driver"]);
  assert.equal(freight.activity, undefined);
  assert.ok(freight.rows.every(({ assignment }) => Object.keys(assignment).every((key) => key === "driver")));
  assert.ok(freight.alerts.every(({ description }) => !description.includes("Trailer")));
  assert.ok(!JSON.stringify(freight).includes("Truck 71"));
  const logistics = project("logistics");
  assert.ok(logistics.activity?.length);
  assert.ok(logistics.alerts.every(({ id }) => id !== "dl-a2"));
  const unavailable = { ...transport, capabilities: transport.capabilities.filter((capability) => capability !== "orders.view") };
  const hidden = deriveDashboard(fixtures, dashboardAccess(unavailable), "today");
  assert.equal(hidden.canReadOrders, false);
  assert.deepEqual(hidden.rows, []);
  assert.deepEqual(hidden.chart, []);
  assert.deepEqual(hidden.resources, []);
  assert.deepEqual(hidden.alerts, []);
  assert.equal(hidden.financials, undefined);
});

test("financial sums use posted period amounts and require entitlement plus capability", () => {
  assert.deepEqual(project("transport").financials, { revenueCents: 164000, transportCostCents: 108000, grossProfitCents: 56000 });
  assert.deepEqual(project("transport", "week").financials, { revenueCents: 403000, transportCostCents: 284500, grossProfitCents: 118500 });
  assert.deepEqual(project("transport", "month").financials, { revenueCents: 535500, transportCostCents: 369000, grossProfitCents: 166500 });
  assert.equal(project("logistics").financials, undefined);
  assert.ok(!JSON.stringify(project("logistics")).includes("212500"));
  assert.equal(project("freight").financials, undefined);
  for (const restricted of [
    { ...transport, capabilities: transport.capabilities.filter((capability) => capability !== "dashboard.financials.view") },
    { ...transport, enabledModules: transport.enabledModules.filter((module) => module !== "finance") },
  ]) assert.equal(deriveDashboard(fixtures, dashboardAccess(restricted), "today").financials, undefined);
});

test("availability counts active assignments once and remain period-independent", () => {
  const { resources } = project("transport");
  assert.deepEqual(resources.map(({ available, assigned, unavailable }) => [available, assigned, unavailable]), [[2, 5, 1], [1, 4, 1], [2, 5, 1]]);
  assert.deepEqual(project("transport", "month").resources, resources);
});

test("ETA distinguishes pickup and delivery, predictions, and actual arrivals", () => {
  const order = find("DT-1042");
  const [pickup, delivery] = order.stops;
  assert.deepEqual(presentEta({ ...order, stops: [{ ...pickup, scheduledAt: pickup.estimate.at }, delivery] }),
    { kind: "pickup", state: "on-time", at: "2026-12-08T12:05:00+01:00" });
  assert.equal(presentEta(find("DT-1043")).kind, "delivery");
  assert.equal(presentEta(find("DT-1043")).state, "late");
  assert.deepEqual(presentEta(find("DT-1045")), { kind: "pickup", state: "early", at: "2026-12-08T13:50:00+01:00", minutes: 25 });
  assert.deepEqual(presentEta(find("DT-1047")), { kind: "delivery", state: "arrived", at: "2026-12-08T08:24:00+01:00" });
  assert.equal(presentEta(find("DT-1049")), undefined);
});

test("an exact noon appointment reports a 12:05 ETA as five minutes late independently of alerts", () => {
  assert.equal(find("DT-1042").stops[0].scheduledAt, "2026-12-08T12:00:00+01:00");
  const row = project("transport").rows.find(({ id }) => id === "DT-1042");
  assert.deepEqual(row.eta, { kind: "pickup", state: "late", at: "2026-12-08T12:05:00+01:00", minutes: 5 });
  assert.deepEqual(row.alerts.map(({ id }) => id), ["dt-a7"]);
  const withoutAlerts = deriveDashboard({ ...fixtures, alerts: [] }, dashboardAccess(transport), "today");
  assert.deepEqual(withoutAlerts.rows.find(({ id }) => id === row.id).eta, row.eta);
});

test("ETA durations show completed minutes and preserve the sub-minute indicator", () => {
  for (const [minutes, expected] of [[0, "0 min"], [0.5, "<1 min"], [1, "1 min"], [5, "5 min"], [45, "45 min"], [59.9, "59 min"]]) {
    assert.equal(formatDurationMinutes(minutes), expected);
  }
});

test("ETA durations format hours and omit zero units", () => {
  for (const [minutes, expected] of [[60, "1h"], [61, "1h 1min"], [90, "1h 30min"], [1300, "21h 40min"], [1439, "23h 59min"]]) {
    assert.equal(formatDurationMinutes(minutes), expected);
  }
});

test("ETA durations format days with their remaining hours and minutes", () => {
  for (const [minutes, expected] of [[1440, "1d"], [1445, "1d 5min"], [1500, "1d 1h"], [1530, "1d 1h 30min"], [2880, "2d"]]) {
    assert.equal(formatDurationMinutes(minutes), expected);
  }
});

test("manual ETA and contextual alerts remain visible with Live Tracking unavailable or unauthorized", () => {
  const logistics = getDemoWorkspace("logistics");
  assert.equal(dashboardAccess(logistics).scopes.tracking, undefined);
  const dashboard = project("logistics");
  const row = dashboard.rows.find(({ id }) => id === "DL-2071");
  assert.deepEqual(row.eta, { kind: "pickup", state: "late", at: "2026-12-08T11:05:00+01:00", minutes: 35 });
  assert.deepEqual(row.alerts.map(({ id, description, href }) => [id, description, href]), [
    ["dl-a1", "Manual ETA is later than the pickup appointment", "/workspace/orders"],
  ]);
  assert.ok(dashboard.alerts.every(({ description }) => !description.includes("GPS")));

  const withoutTracking = { ...transport, capabilities: transport.capabilities.filter((capability) => capability !== "tracking.view") };
  const scoped = deriveDashboard(fixtures, dashboardAccess(withoutTracking), "today");
  const stale = scoped.rows.find(({ id }) => id === "DT-1046");
  assert.equal(stale.eta.state, "stale");
  assert.deepEqual(stale.alerts.map(({ id }) => id), ["dt-a3"]);
  assert.ok(scoped.alerts.every(({ href }) => href !== "/workspace/tracking"));
});

test("missing ETA stays unknown and old estimates are marked stale", () => {
  assert.deepEqual(presentEta(find("DT-1044")), { kind: "pickup", state: "unknown" });
  assert.deepEqual(presentEta(find("DT-1046")), { kind: "delivery", state: "stale", at: "2026-12-09T08:50:00+01:00" });
});

test("multiple alerts remain independent from lifecycle and sort by severity", () => {
  const dashboard = project("transport");
  const row = dashboard.rows.find(({ id }) => id === "DT-1046");
  assert.equal(row.lifecycle, "departed-from-pickup");
  assert.deepEqual(row.alerts.map(({ severity }) => severity), ["attention", "information"]);
  assert.equal(dashboard.alerts[0].severity, "critical");
});

test("unassigned resources and trailers not required have distinct states", () => {
  const { rows } = project("transport");
  const pending = rows.find(({ id }) => id === "DT-1044");
  const rigid = rows.find(({ id }) => id === "DT-1045");
  assert.equal(pending.assignment.driver.state, "unassigned");
  assert.equal(pending.assignment.truck.state, "unassigned");
  assert.equal(pending.assignment.trailer.state, "unassigned");
  assert.equal(rigid.assignment.trailer.state, "not-required");
});

test("chart and upcoming stops use period appointments and skip cancelled orders", () => {
  const dashboard = project("transport");
  assert.equal(dashboard.chart.reduce((count, row) => count + row.pickup, 0), 4);
  assert.equal(dashboard.chart.reduce((count, row) => count + row.delivery, 0), 5);
  assert.ok(dashboard.upcoming.some(({ kind }) => kind === "pickup"));
  assert.ok(dashboard.upcoming.some(({ kind }) => kind === "delivery"));
  assert.ok(dashboard.upcoming.every(({ orderId }) => !["DT-1049", "DT-1052", "DT-1053"].includes(orderId)));
});

test("empty datasets provide zero totals and empty lists", () => {
  const dashboard = deriveDashboard(emptyDashboard, dashboardAccess(transport), "today");
  assert.deepEqual(dashboard.counts, { pending: 0, assigned: 0, completed: 0, cancelled: 0 });
  assert.deepEqual(dashboard.rows, []);
  assert.deepEqual(dashboard.upcoming, []);
  assert.deepEqual(dashboard.alerts, []);
  assert.deepEqual(dashboard.activity, []);
  assert.deepEqual(dashboard.financials, { revenueCents: 0, transportCostCents: 0, grossProfitCents: 0 });
});
