import { isVisibleInDemo, type DemoWorkspace } from "../workspace/demo-workspaces";
import { destinations, type WorkspacePath } from "../workspace/navigation";

export const reportTimeZone = "Europe/Ljubljana";
export const demoAsOf = "2026-12-08T10:00:00+01:00";
export const periods = { today: "Today", week: "This Week", month: "This Month" } as const;
export type Period = keyof typeof periods;
export const lifecycleLabels = {
  draft: "Draft",
  pending: "Pending Assignment",
  "in-route": "In Route",
  "arrived-at-pickup": "Arrived at Pickup",
  "departed-from-pickup": "Departed from Pickup",
  "in-transit": "In Transit",
  "arrived-at-delivery": "Arrived at Delivery",
  "departed-from-delivery": "Departed from Delivery",
  "departed-empty": "Departed Empty",
  completed: "Completed",
  cancelled: "Cancelled",
} as const;
export type Lifecycle = keyof typeof lifecycleLabels;
export type OrderGroup = "pending" | "assigned" | "completed" | "cancelled";
export type ResourceKind = "driver" | "truck" | "trailer";
export type StopKind = "pickup" | "delivery";
export type Severity = "information" | "attention" | "critical";
type Scope = "orders" | "dispatch" | "tracking" | "documents" | ResourceKind;

export type Stop = {
  kind: StopKind;
  place: string;
  scheduledAt: string;
  arrivedAt?: string;
  departedAt?: string;
  estimate?: { at: string; updatedAt: string; source: "Driver report" | "Dispatcher estimate" };
};

export type Order = {
  id: string;
  customer: string;
  lifecycle: Lifecycle;
  stops: readonly [Stop, Stop, ...Stop[]];
  assignment: Partial<Record<ResourceKind, string>>;
  trailerRequired: boolean;
  completedAt?: string;
  cancelledAt?: string;
};

type Resource = { id: string; label: string; kind: ResourceKind; blocked?: boolean };
type ScopedEvent = { id: string; orderId: string; description: string; scope: Scope };
type Alert = ScopedEvent & { severity: Severity };
type Activity = ScopedEvent & { recordedAt: string; actualAt?: string; actor: { kind: "user" | "system"; name: string } };
type LedgerEntry = { orderId: string; bookedAt: string; revenueCents: number; transportCostCents: number };
export type DashboardFixtures = {
  orders: readonly Order[];
  resources: readonly Resource[];
  alerts: readonly Alert[];
  activity: readonly Activity[];
  ledger: readonly LedgerEntry[];
};

const destinationById = new Map(destinations.map(({ destination }) => [destination.id, destination]));
const scopeDestination: Record<Scope, string> = {
  orders: "orders-all", dispatch: "dispatch", tracking: "tracking", documents: "documents",
  driver: "drivers", truck: "vehicles", trailer: "trailers",
};
export const resourceKinds: readonly ResourceKind[] = ["truck", "trailer", "driver"];
export const severityLabels: Record<Severity, string> = { information: "Information", attention: "Needs attention", critical: "Critical" };
const severityOrder: Record<Severity, number> = { critical: 0, attention: 1, information: 2 };
const groupDestination: Record<OrderGroup, string> = {
  pending: "orders-pending", assigned: "orders-assigned", completed: "orders-completed", cancelled: "orders-cancelled",
};

export function dashboardAccess(workspace: DemoWorkspace) {
  function link(id: string) {
    const destination = destinationById.get(id);
    return destination && isVisibleInDemo(destination, workspace) ? destination.href : undefined;
  }

  const scopes = {
    orders: link(scopeDestination.orders), dispatch: link(scopeDestination.dispatch), tracking: link(scopeDestination.tracking),
    documents: link(scopeDestination.documents), driver: link(scopeDestination.driver), truck: link(scopeDestination.truck), trailer: link(scopeDestination.trailer),
  };
  return {
    dashboard: Boolean(link("dashboard")),
    scopes,
    orderLinks: {
      pending: link(groupDestination.pending), assigned: link(groupDestination.assigned),
      completed: link(groupDestination.completed), cancelled: link(groupDestination.cancelled),
    },
    financials: Boolean(link("invoices") && workspace.capabilities.includes("dashboard.financials.view")),
    activity: workspace.capabilities.includes("dashboard.activity.view"),
  };
}

const calendarFormat = new Intl.DateTimeFormat("en-CA", { timeZone: reportTimeZone, year: "numeric", month: "2-digit", day: "2-digit" });
const clockFormat = new Intl.DateTimeFormat("en-GB", { timeZone: reportTimeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const labelFormat = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short" });
const timestampFormat = new Intl.DateTimeFormat("en-GB", { timeZone: reportTimeZone, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const snapshotFormat = new Intl.DateTimeFormat("en-GB", { timeZone: reportTimeZone, day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const currencyFormat = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });
const numberFormat = new Intl.NumberFormat("en-GB");
const dateKey = (date: Date) => date.toISOString().slice(0, 10);
const calendarDate = (key: string) => new Date(`${key}T00:00:00Z`);

function operatingDay(timestamp: string) {
  const parts = calendarFormat.formatToParts(new Date(timestamp));
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((value) => value.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function plusDays(date: Date, count: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + count);
  return result;
}

export function periodBounds(period: Period) {
  const today = calendarDate(operatingDay(demoAsOf));
  if (period === "today") return { start: dateKey(today), end: dateKey(plusDays(today, 1)) };
  if (period === "week") {
    const monday = plusDays(today, -((today.getUTCDay() + 6) % 7));
    return { start: dateKey(monday), end: dateKey(plusDays(monday, 7)) };
  }
  const month = new Date(today);
  month.setUTCDate(1);
  const next = new Date(month);
  next.setUTCMonth(next.getUTCMonth() + 1);
  return { start: dateKey(month), end: dateKey(next) };
}

function inPeriod(timestamp: string | undefined, { start, end }: ReturnType<typeof periodBounds>) {
  if (!timestamp) return false;
  const day = operatingDay(timestamp);
  return day >= start && day < end;
}

export function formatPeriod(period: Period) {
  const { start, end } = periodBounds(period);
  const first = labelFormat.format(calendarDate(start));
  const last = labelFormat.format(plusDays(calendarDate(end), -1));
  return first === last ? first : `${first} – ${last}`;
}

export const formatTimestamp = (value: string) => timestampFormat.format(new Date(value));
export const snapshotLabel = snapshotFormat.format(new Date(demoAsOf));
export const formatCurrency = (cents: number) => currencyFormat.format(cents / 100);
export const formatCount = (value: number) => numberFormat.format(value);

export function orderGroup(status: Lifecycle): OrderGroup | undefined {
  if (status === "draft") return undefined;
  if (status === "pending" || status === "completed" || status === "cancelled") return status;
  return "assigned";
}

export type Eta = { kind: StopKind } & (
  | { state: "unknown"; at?: never }
  | { state: "stale" | "on-time" | "arrived"; at: string }
  | { state: "early" | "late"; at: string; minutes: number }
);

export function presentEta(order: Order): Eta | undefined {
  if (order.lifecycle === "cancelled") return undefined;
  const stop = order.stops.find((stop) => !stop.arrivedAt) ?? order.stops[order.stops.length - 1];
  if (stop.arrivedAt) return { kind: stop.kind, state: "arrived", at: stop.arrivedAt };
  if (!stop.estimate) return { kind: stop.kind, state: "unknown" };

  const { at, updatedAt } = stop.estimate;
  const minutesOld = (Date.parse(demoAsOf) - Date.parse(updatedAt)) / 60000;
  if (minutesOld > 90) return { kind: stop.kind, state: "stale", at };

  const difference = (Date.parse(at) - Date.parse(stop.scheduledAt)) / 60000;
  if (difference === 0) return { kind: stop.kind, state: "on-time", at };
  return { kind: stop.kind, state: difference > 0 ? "late" : "early", at, minutes: Math.abs(difference) };
}

type ProjectedAlert = { id: string; orderId: string; description: string; severity: Severity; href?: WorkspacePath };
type ResourceCell = { state: "assigned"; label: string } | { state: "unassigned" | "not-required" };
export type DashboardRow = {
  id: string; customer: string; lifecycle: Lifecycle; href?: WorkspacePath;
  pickup: Pick<Stop, "place" | "scheduledAt">; delivery: Pick<Stop, "place" | "scheduledAt">;
  assignment: Partial<Record<ResourceKind, ResourceCell>>;
  eta?: Eta; alerts: ProjectedAlert[];
};

function stopsInPeriod(orders: readonly Order[], range: ReturnType<typeof periodBounds>) {
  return orders.filter(({ lifecycle }) => lifecycle !== "draft" && lifecycle !== "cancelled")
    .flatMap(({ stops }) => stops.filter((stop) => inPeriod(stop.scheduledAt, range)));
}

function activityBuckets(stops: readonly Stop[], period: Period, range: ReturnType<typeof periodBounds>) {
  const result: { label: string; pickup: number; delivery: number }[] = [];
  if (period === "today") {
    for (let hour = 0; hour < 24; hour += 6) {
      const start = `${hour}`.padStart(2, "0");
      const end = `${hour + 6}`.padStart(2, "0");
      const matching = stops.filter((stop) => {
        const time = clockFormat.format(new Date(stop.scheduledAt));
        return time >= `${start}:00` && time < `${end}:00`;
      });
      result.push({ label: `${start}–${end}`, pickup: matching.filter(({ kind }) => kind === "pickup").length, delivery: matching.filter(({ kind }) => kind === "delivery").length });
    }
    return result;
  }

  const bucketDays = period === "week" ? 1 : 7;
  for (let start = calendarDate(range.start); dateKey(start) < range.end; start = plusDays(start, bucketDays)) {
    const end = plusDays(start, bucketDays);
    const boundedEnd = dateKey(end) > range.end ? calendarDate(range.end) : end;
    const matching = stops.filter(({ scheduledAt }) => inPeriod(scheduledAt, { start: dateKey(start), end: dateKey(boundedEnd) }));
    const label = bucketDays === 1 ? labelFormat.format(start) : `${start.getUTCDate()}–${plusDays(boundedEnd, -1).getUTCDate()} ${labelFormat.format(start).split(" ").at(-1)}`;
    result.push({ label, pickup: matching.filter(({ kind }) => kind === "pickup").length, delivery: matching.filter(({ kind }) => kind === "delivery").length });
  }
  return result;
}

export function deriveDashboard(fixtures: DashboardFixtures, access: ReturnType<typeof dashboardAccess>, period: Period) {
  const range = periodBounds(period);
  const canReadOrders = access.dashboard && Boolean(access.scopes.orders);
  const orders = canReadOrders ? fixtures.orders : [];
  const pending = orders.filter(({ lifecycle }) => orderGroup(lifecycle) === "pending");
  const assigned = orders.filter(({ lifecycle }) => orderGroup(lifecycle) === "assigned");
  const completed = orders.filter(({ lifecycle, completedAt }) => lifecycle === "completed" && inPeriod(completedAt, range));
  const cancelled = orders.filter(({ lifecycle, cancelledAt }) => lifecycle === "cancelled" && inPeriod(cancelledAt, range));
  const backlog = [...pending, ...assigned];
  const shownIds = new Set([...assigned, ...pending, ...completed, ...cancelled].map(({ id }) => id));
  const orderIds = new Set(orders.map(({ id }) => id));
  const visibleKinds = canReadOrders ? resourceKinds.filter((kind) => access.scopes[kind]) : [];
  const resourcesById = new Map(fixtures.resources.filter(({ kind }) => visibleKinds.includes(kind)).map((item) => [item.id, item]));
  const alerts: ProjectedAlert[] = fixtures.alerts.filter(({ orderId, scope }) => shownIds.has(orderId) && access.scopes[scope])
    .sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity])
    .map(({ id, orderId, description, severity, scope }) => ({ id, orderId, description, severity, href: scope === "orders" ? access.scopes.orders : access.scopes[scope] }));

  function assignCell(order: Order, kind: ResourceKind): ResourceCell {
    if (kind === "trailer" && !order.trailerRequired) return { state: "not-required" };
    const id = order.assignment[kind];
    const item = id ? resourcesById.get(id) : undefined;
    return item?.kind === kind ? { state: "assigned", label: item.label } : { state: "unassigned" };
  }

  const rows: DashboardRow[] = orders.filter(({ id }) => shownIds.has(id)).map((order) => {
    const pickup = order.stops[0];
    const delivery = order.stops[order.stops.length - 1];
    const group = orderGroup(order.lifecycle);
    return {
      id: order.id, customer: order.customer, lifecycle: order.lifecycle, href: group && access.orderLinks[group],
      pickup: { place: pickup.place, scheduledAt: pickup.scheduledAt }, delivery: { place: delivery.place, scheduledAt: delivery.scheduledAt },
      assignment: Object.fromEntries(visibleKinds.map((kind) => [kind, assignCell(order, kind)])),
      eta: presentEta(order), alerts: alerts.filter(({ orderId }) => orderId === order.id),
    };
  });
  const resources = visibleKinds.map((kind) => {
    const activeIds = new Set(backlog.map(({ assignment }) => assignment[kind]));
    const counts = { available: 0, assigned: 0, unavailable: 0 };
    for (const resource of resourcesById.values()) {
      if (resource.kind !== kind) continue;
      const state = resource.blocked ? "unavailable" : activeIds.has(resource.id) ? "assigned" : "available";
      counts[state]++;
    }
    return { kind, href: access.scopes[kind], ...counts };
  });
  const upcoming = backlog.flatMap((order) => order.stops.flatMap(({ kind, place, scheduledAt, arrivedAt }) =>
    !arrivedAt && Date.parse(scheduledAt) >= Date.parse(demoAsOf) && inPeriod(scheduledAt, range)
      ? [{ orderId: order.id, kind, place, scheduledAt, href: access.orderLinks[order.lifecycle === "pending" ? "pending" : "assigned"] }] : []))
    .sort((a, b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt));
  const financials = canReadOrders && access.financials ? fixtures.ledger.filter(({ orderId, bookedAt }) => orderIds.has(orderId) && inPeriod(bookedAt, range))
    .reduce((totals, entry) => ({
      revenueCents: totals.revenueCents + entry.revenueCents,
      transportCostCents: totals.transportCostCents + entry.transportCostCents,
      grossProfitCents: totals.grossProfitCents + entry.revenueCents - entry.transportCostCents,
    }), { revenueCents: 0, transportCostCents: 0, grossProfitCents: 0 }) : undefined;
  const activity = canReadOrders && access.activity ? fixtures.activity.filter(({ orderId, scope, recordedAt }) => orderIds.has(orderId) && access.scopes[scope] && inPeriod(recordedAt, range))
    .sort((a, b) => Date.parse(b.recordedAt) - Date.parse(a.recordedAt))
    .map(({ id, orderId, description, scope, recordedAt, actualAt, actor }) => ({ id, orderId, description, recordedAt, actualAt, actor, href: access.scopes[scope] })) : undefined;
  const chart = canReadOrders ? activityBuckets(stopsInPeriod(orders, range), period, range) : [];

  return {
    canReadOrders, rows, alerts, upcoming, chart, resources, financials, activity,
    visibleKinds, orderLinks: access.orderLinks, ordersHref: access.scopes.orders,
    counts: { pending: pending.length, assigned: assigned.length, completed: completed.length, cancelled: cancelled.length },
  };
}
