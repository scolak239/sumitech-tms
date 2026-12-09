import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { DataTable, type TableColumn } from "@/components/ui/data-table";
import { Card, StatusIndicator, type StatusTone } from "@/components/ui/surface";
import { formatDurationMinutes } from "./format-duration";
import { formatTimestamp, lifecycleLabels, type DashboardRow, type Eta, type Lifecycle, type ResourceKind } from "./model";
import type { WorkspacePath } from "../workspace/navigation";
import { dashboardColumns, type ColumnId, type DashboardColumn } from "./presentation";

const lifecycleTone: Record<Lifecycle, StatusTone> = {
  draft: "neutral", pending: "neutral", "in-route": "info", "arrived-at-pickup": "info", "departed-from-pickup": "info",
  "in-transit": "info", "arrived-at-delivery": "info", "departed-from-delivery": "info", "departed-empty": "info",
  completed: "success", cancelled: "error",
};
const etaState = {
  unknown: { label: "Unknown", tone: "text-muted-foreground" },
  stale: { label: "Stale estimate", tone: "text-status-warning-foreground" },
  "on-time": { label: "On time", tone: "text-status-success-foreground" },
  arrived: { label: "Arrived", tone: "text-status-success-foreground" },
} as const;

function EtaCell({ eta }: { eta?: Eta }) {
  if (!eta) return <span className="text-muted-foreground">No next stop</span>;
  const { label, tone } = eta.state === "early" || eta.state === "late"
    ? {
      label: `${formatDurationMinutes(eta.minutes)} ${eta.state}`,
      tone: eta.state === "early" ? "text-status-info-foreground" : "text-status-warning-foreground",
    }
    : etaState[eta.state];
  const stop = eta.kind === "pickup" ? "Pickup" : "Delivery";
  const caption = eta.state === "arrived" ? `Actual ${stop.toLowerCase()} arrival` : `${stop} ETA`;
  return (
    <div className="py-0.5 leading-4">
      <div className="font-medium tabular-nums">{eta.at ? <time dateTime={eta.at}>{formatTimestamp(eta.at)}</time> : label}</div>
      <div className="text-meta leading-4 text-muted-foreground">
        {caption}{eta.at && eta.state !== "arrived" && <> · <span className={tone}>{label}</span></>}
      </div>
    </div>
  );
}

function resourceCell(kind: ResourceKind): TableColumn<DashboardRow>["cell"] {
  return ({ assignment }) => {
    const field = assignment[kind];
    if (field?.state === "assigned") return field.label;
    return <span className="text-muted-foreground">{field?.state === "not-required" ? "Not required" : "Unassigned"}</span>;
  };
}

export function OrdersTable({ rows, visibleColumns = dashboardColumns.filter((column) => !("scope" in column)), ordersHref, configuration, alertsVisible = false, loading = false }: {
  rows: readonly DashboardRow[];
  visibleColumns?: readonly DashboardColumn[];
  ordersHref?: WorkspacePath;
  configuration?: ReactNode;
  alertsVisible?: boolean;
  loading?: boolean;
}) {
  const cells: Record<ColumnId, TableColumn<DashboardRow>["cell"]> = {
    order: ({ id, href }) => href
      ? <Link href={href} className="rounded-control font-semibold text-selected-foreground hover:underline" aria-label={`${id}, open order list`}>{id}</Link>
      : <span className="font-semibold">{id}</span>,
    customer: ({ customer }) => customer,
    route: ({ pickup, delivery }) => (
        <div className="py-0.5 leading-4">
          <div className="flex items-center gap-1.5 font-medium">
            {pickup.place}<ArrowRight aria-hidden="true" className="size-3 text-muted-foreground" /><span className="sr-only">to</span>{delivery.place}
          </div>
          <div className="text-meta leading-4 text-muted-foreground">
            <time dateTime={pickup.scheduledAt}>{formatTimestamp(pickup.scheduledAt)}</time>
            <span aria-hidden="true"> → </span><span className="sr-only"> delivery </span>
            <time dateTime={delivery.scheduledAt}>{formatTimestamp(delivery.scheduledAt)}</time>
          </div>
        </div>
    ),
    driver: resourceCell("driver"),
    truck: resourceCell("truck"),
    trailer: resourceCell("trailer"),
    eta: ({ eta }) => <EtaCell eta={eta} />,
    status: ({ lifecycle }) => (
        <StatusIndicator tone={lifecycleTone[lifecycle]} className="max-w-36 whitespace-normal leading-4">
          {lifecycleLabels[lifecycle]}
        </StatusIndicator>
    ),
    alerts: ({ alerts, id }) => {
      if (!alerts.length) return <span className="text-muted-foreground">No alerts</span>;
      const notice = (
        <StatusIndicator tone={alerts[0].severity === "critical" ? "error" : alerts[0].severity === "attention" ? "warning" : "info"}>
          {alerts.length} {alerts.length === 1 ? "alert" : "alerts"}
        </StatusIndicator>
      );
      return alertsVisible
        ? <a href="#operational-alerts" className="rounded-control hover:underline" aria-label={`${id}, ${alerts.length} ${alerts.length === 1 ? "alert" : "alerts"}, open Operational Alerts`}>{notice}</a>
        : notice;
    },
  };
  const columns = visibleColumns.map(({ id, label }) => ({ id, header: label, cell: cells[id] }));

  return (
    <Card>
      <section aria-labelledby="dashboard-orders-heading">
        <div className="flex flex-wrap items-start justify-between gap-2 px-4 py-3.5">
          <div>
            <h2 id="dashboard-orders-heading" className="text-section font-semibold">Transport Orders</h2>
            <p className="text-meta text-muted-foreground">Current backlog and period outcomes · CET</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {configuration}
            {ordersHref && <Link href={ordersHref} className="inline-flex min-h-control items-center gap-1.5 rounded-control text-body font-medium text-selected-foreground hover:underline">All Orders <ArrowUpRight aria-hidden="true" className="size-4" /></Link>}
          </div>
        </div>
        <p className="px-4 pb-2 text-meta text-muted-foreground sm:hidden">Scroll the table to see all columns.</p>
        <div className="border-t border-border [&>[role=region]]:relative [&_td]:px-2 [&_th]:px-2 [&_td:first-child]:ps-3 [&_th:first-child]:ps-3 [&_td:last-child]:pe-3 [&_th:last-child]:pe-3 lg:[&_td]:px-1.5 lg:[&_th]:px-1.5">
          <DataTable caption="Dashboard transport orders" columns={columns} rows={rows} rowKey={({ id }) => id} loading={loading}
            loadingLabel="Loading dashboard orders" emptyState={{ title: "No transport orders", description: "Open orders and period outcomes will appear here." }} />
        </div>
      </section>
    </Card>
  );
}
