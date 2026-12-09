import type { dashboardAccess } from "./model";

type Access = ReturnType<typeof dashboardAccess>;

export const dashboardWidgets = [
  { id: "order-kpis", label: "Order KPI Cards", layout: "full", requires: "orders" },
  { id: "transport-orders", label: "Transport Orders", layout: "full", requires: "orders" },
  { id: "operational-alerts", label: "Operational Alerts", layout: "half", requires: "orders" },
  { id: "upcoming-stops", label: "Upcoming Pickups & Deliveries", layout: "half", requires: "orders" },
  { id: "resource-availability", label: "Resource Availability", layout: "half", requires: "resources" },
  { id: "transport-activity", label: "Transport Activity", layout: "half", requires: "orders" },
  { id: "financial-summary", label: "Financial Summary", layout: "half", requires: "financials" },
  { id: "recent-activity", label: "Recent Operational Activity", layout: "half", requires: "activity" },
] as const;

export type DashboardWidget = typeof dashboardWidgets[number];
export type WidgetId = DashboardWidget["id"];

export const dashboardColumns = [
  { id: "order", label: "Order ID", required: true },
  { id: "customer", label: "Customer" },
  { id: "route", label: "Pickup / Delivery" },
  { id: "driver", label: "Driver", scope: "driver" },
  { id: "truck", label: "Truck", scope: "truck" },
  { id: "trailer", label: "Trailer", scope: "trailer" },
  { id: "eta", label: "Next-stop ETA" },
  { id: "status", label: "Status" },
  { id: "alerts", label: "Alerts" },
] as const;

export type DashboardColumn = typeof dashboardColumns[number];
export type ColumnId = DashboardColumn["id"];

export type DashboardLayout = {
  widgetOrder: readonly WidgetId[];
  hiddenWidgets: readonly WidgetId[];
  hiddenColumns: readonly ColumnId[];
};

// Registry order is the default layout. A widget or column is visible unless explicitly hidden.
export const defaultDashboardLayout: DashboardLayout = {
  widgetOrder: dashboardWidgets.map(({ id }) => id),
  hiddenWidgets: [],
  hiddenColumns: [],
};

function recognizedIds<Id extends string>(value: unknown, ids: readonly Id[]): Id[] {
  const known = new Set<string>(ids);
  return Array.isArray(value) ? [...new Set(value.filter((id): id is Id => typeof id === "string" && known.has(id)))] : [];
}

export function normalizeDashboardLayout(value: unknown): DashboardLayout {
  if (!value || typeof value !== "object") return defaultDashboardLayout;
  const saved = value as Record<string, unknown>;
  const defaults = defaultDashboardLayout.widgetOrder;
  const order = recognizedIds(saved.widgetOrder, defaults);
  return {
    widgetOrder: [...new Set([...order, ...defaults])],
    hiddenWidgets: recognizedIds(saved.hiddenWidgets, defaults),
    hiddenColumns: recognizedIds(saved.hiddenColumns, dashboardColumns.filter((column) => !("required" in column)).map(({ id }) => id)),
  };
}

export function eligibleWidgets(layout: DashboardLayout, access: Access) {
  if (!access.dashboard || !access.scopes.orders) return [];
  const available = dashboardWidgets.filter(({ requires }) => {
    if (requires === "orders") return true;
    if (requires === "resources") return Boolean(access.scopes.driver || access.scopes.truck || access.scopes.trailer);
    return access[requires];
  });
  return layout.widgetOrder.flatMap((id) => available.filter((widget) => widget.id === id));
}

export function eligibleColumns(access: Access) {
  if (!access.dashboard || !access.scopes.orders) return [];
  return dashboardColumns.filter((column) => !("scope" in column) || access.scopes[column.scope]);
}

export function visibleColumns(layout: DashboardLayout, access: Access) {
  return eligibleColumns(access).filter((column) => "required" in column || !layout.hiddenColumns.includes(column.id));
}

export function widgetRows(widgets: readonly DashboardWidget[]) {
  const rows: DashboardWidget[][] = [];
  for (const widget of widgets) {
    const previous = rows.at(-1);
    if (widget.layout === "half" && previous?.length === 1 && previous[0].layout === "half") previous.push(widget);
    else rows.push([widget]);
  }
  return rows;
}
