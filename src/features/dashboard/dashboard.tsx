"use client";

import { ArrowUpRight, CircleCheck, CircleX, ClipboardCheck, Clock3, Truck, UserRound } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/fields";
import { Badge, Card, StatusIndicator } from "@/components/ui/surface";
import type { DemoWorkspace } from "../workspace/demo-workspaces";
import { updatePersonalPreferences, useHydratedDemoWorkspace, usePersonalPreferences } from "../workspace/preferences";
import { CustomizeColumns, CustomizeDashboard } from "./customize-dashboard";
import { dashboardFixtures } from "./fixtures";
import { getDestination } from "../workspace/navigation";
import { dashboardAccess, deriveDashboard, formatCount, formatCurrency, formatPeriod, formatTimestamp, periods, reportTimeZone, severityLabels, snapshotLabel, type Period } from "./model";
import { OrdersTable } from "./order-table";
import { defaultDashboardLayout, eligibleWidgets, visibleColumns, widgetRows, type DashboardLayout, type WidgetId } from "./presentation";

const kpis = [
  { key: "pending", label: "Pending Orders", icon: Clock3, context: "Current backlog" },
  { key: "assigned", label: "Assigned Orders", icon: ClipboardCheck, context: "Current backlog" },
  { key: "completed", label: "Completed Orders", icon: CircleCheck, context: "Selected period" },
  { key: "cancelled", label: "Cancelled Orders", icon: CircleX, context: "Selected period" },
] as const;
const resourceCopy = {
  truck: { title: "Vehicle availability", icon: Truck },
  trailer: { title: "Trailer availability", icon: Truck },
  driver: { title: "Driver availability", icon: UserRound },
} as const;
const activitySeries = {
  pickup: { label: "Pickup", fill: "bg-primary" },
  delivery: { label: "Delivery", fill: "bg-control-border" },
} as const;

function Panel({ id, title, description, children }: { id: string; title: string; description?: string; children: ReactNode }) {
  return (
    <Card>
      <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-4">
        <div className="border-b border-border px-4 py-3">
          <h2 id={`${id}-heading`} className="text-section font-semibold">{title}</h2>
          {description && <p className="text-meta text-muted-foreground">{description}</p>}
        </div>
        {children}
      </section>
    </Card>
  );
}

function DashboardEmpty({ children }: { children: ReactNode }) {
  return <p className="px-4 py-4 text-body text-muted-foreground">{children}</p>;
}

function OrderReference({ id, href }: { id: string; href?: string }) {
  const label = href && getDestination(href)?.destination.label;
  return href ? <Link href={href} aria-label={label ? `${id}, open ${label}` : undefined} className="rounded-control font-medium text-selected-foreground hover:underline">{id}</Link> : <span>{id}</span>;
}

type Projection = ReturnType<typeof deriveDashboard>;

function Alerts({ alerts }: Pick<Projection, "alerts">) {
  return (
    <Panel id="operational-alerts" title="Operational Alerts" description={`${alerts.length} ${alerts.length === 1 ? "alert" : "alerts"} on displayed orders`}>
      {alerts.length ? (
        <div role="region" aria-label="Operational alert list" tabIndex={0} className="max-h-72 overflow-y-auto focus-visible:-outline-offset-2">
          <ul className="divide-y divide-border">
            {alerts.map(({ id, orderId, description, severity, href }) => (
              <li key={id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2">
                <div className="min-w-0 text-body">
                  <p className="font-medium">{description}</p>
                  <p className="text-meta text-muted-foreground"><OrderReference id={orderId} href={href} /></p>
                </div>
                <StatusIndicator tone={severity === "critical" ? "error" : severity === "attention" ? "warning" : "info"}>{severityLabels[severity]}</StatusIndicator>
              </li>
            ))}
          </ul>
        </div>
      ) : <DashboardEmpty>No alerts on displayed orders.</DashboardEmpty>}
    </Panel>
  );
}

function Upcoming({ upcoming }: Pick<Projection, "upcoming">) {
  return (
    <Panel id="upcoming-stops" title="Upcoming pickups and deliveries" description="Scheduled in the selected period · CET">
      {upcoming.length ? (
        <div role="region" aria-label="Upcoming stop list" tabIndex={0} className="max-h-72 overflow-y-auto focus-visible:-outline-offset-2">
          <ul className="divide-y divide-border">
            {upcoming.map(({ orderId, kind, place, scheduledAt, href }) => (
              <li key={`${orderId}-${kind}-${scheduledAt}`} className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-4 py-2">
                <div className="min-w-0">
                  <p className="text-body font-medium">{place} <span className="font-normal text-muted-foreground">· {kind === "pickup" ? "Pickup" : "Delivery"}</span></p>
                  <p className="text-meta text-muted-foreground"><OrderReference id={orderId} href={href} /></p>
                </div>
                <time dateTime={scheduledAt} className="text-meta tabular-nums text-muted-foreground">{formatTimestamp(scheduledAt)}</time>
              </li>
            ))}
          </ul>
        </div>
      ) : <DashboardEmpty>No upcoming stops in the selected period.</DashboardEmpty>}
    </Panel>
  );
}

function ResourceAvailability({ resources }: Pick<Projection, "resources">) {
  if (!resources.length) return null;
  return (
    <Panel id="resource-availability" title="Resource availability" description="Current snapshot">
      <ul className="divide-y divide-border">
        {resources.map(({ kind, href, available, assigned, unavailable }) => {
          const { title, icon: Icon } = resourceCopy[kind];
          return (
            <li key={kind} className="px-4 py-2.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-2 text-body font-medium"><Icon aria-hidden="true" className="size-4 text-muted-foreground" />{title}</span>
                {href && <Link href={href} className="rounded-control text-meta font-medium text-selected-foreground hover:underline" aria-label={`View ${title.toLowerCase()}`}>View <ArrowUpRight aria-hidden="true" className="inline size-3.5" /></Link>}
              </div>
              <dl className="mt-1 grid grid-cols-3 gap-1 text-meta text-muted-foreground">
                <div><dt>Available</dt><dd className="font-semibold tabular-nums text-status-success-foreground">{formatCount(available)}</dd></div>
                <div><dt>Assigned</dt><dd className="font-semibold tabular-nums text-foreground">{formatCount(assigned)}</dd></div>
                <div><dt>Unavailable</dt><dd className="font-semibold tabular-nums text-foreground">{formatCount(unavailable)}</dd></div>
              </dl>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

function ActivityChart({ chart }: Pick<Projection, "chart">) {
  const maximum = Math.max(0, ...chart.map(({ pickup, delivery }) => pickup + delivery));
  return (
    <Panel id="transport-activity" title="Transport activity" description="Scheduled stops in the selected period">
      {maximum > 0 ? (
        <div className="px-4 py-2">
          <ul aria-label="Transport activity legend" className="mb-1 flex flex-wrap gap-x-4 gap-y-1 text-meta text-muted-foreground">
            {Object.values(activitySeries).map(({ label, fill }) => (
              <li key={label} className="flex items-center gap-1.5">
                <span aria-hidden="true" className={`size-2.5 rounded-sm ${fill}`} />
                {label}
              </li>
            ))}
          </ul>
          <table className="w-full table-fixed text-meta tabular-nums">
            <caption className="sr-only">Scheduled pickups and deliveries by reporting interval</caption>
            <thead className="text-muted-foreground">
              <tr><th scope="col" className="w-20 py-1 text-start font-medium">Interval</th><th aria-hidden="true" /><th scope="col" className="w-13 text-end font-medium">Pickup</th><th scope="col" className="w-14 text-end font-medium">Delivery</th></tr>
            </thead>
            <tbody>
              {chart.map(({ label, pickup, delivery }) => (
                <tr key={label} className="border-t border-border">
                  <th scope="row" className="py-1.5 text-start font-medium">{label}</th>
                  <td aria-hidden="true">
                    <div className="flex h-2.5 overflow-hidden rounded-badge bg-surface-secondary">
                      <div className={activitySeries.pickup.fill} style={{ width: `${pickup / maximum * 100}%` }} />
                      <div className={activitySeries.delivery.fill} style={{ width: `${delivery / maximum * 100}%` }} />
                    </div>
                  </td>
                  <td className="text-end">{pickup}</td><td className="text-end">{delivery}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <DashboardEmpty>No scheduled activity in the selected period.</DashboardEmpty>}
    </Panel>
  );
}

function FinancialSummary({ financials }: Pick<Projection, "financials">) {
  if (!financials) return null;
  return (
    <Panel id="financial-summary" title="Financial summary" description="Synthetic posted amounts · Selected period">
      <dl className="grid gap-3 p-4 sm:grid-cols-3">
        {[
          { label: "Revenue", cents: financials.revenueCents },
          { label: "Transport costs", cents: financials.transportCostCents },
          { label: "Gross profit", cents: financials.grossProfitCents },
        ].map(({ label, cents }) => <div key={label}><dt className="text-meta text-muted-foreground">{label}</dt><dd className="text-section font-semibold tabular-nums">{formatCurrency(cents)}</dd></div>)}
      </dl>
    </Panel>
  );
}

function RecentActivity({ activity }: Pick<Projection, "activity">) {
  if (!activity) return null;
  return (
    <Panel id="recent-activity" title="Recent operational activity" description="Recorded in the selected period · CET">
      {activity.length ? <ul className="divide-y divide-border">
        {activity.map(({ id, orderId, description, recordedAt, actualAt, actor, href }) => (
          <li key={id} className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-4 py-2">
            <div>
              <p className="text-body font-medium">{description}</p>
              <p className="text-meta text-muted-foreground"><OrderReference id={orderId} href={href} /> · {actor.name} ({actor.kind})</p>
            </div>
            <div className="text-meta tabular-nums text-muted-foreground sm:text-end">
              {actualAt && actualAt !== recordedAt && <p>Actual <time dateTime={actualAt}>{formatTimestamp(actualAt)}</time></p>}
              <p>Recorded <time dateTime={recordedAt}>{formatTimestamp(recordedAt)}</time></p>
            </div>
          </li>
        ))}
      </ul> : <DashboardEmpty>No recorded activity in the selected period.</DashboardEmpty>}
    </Panel>
  );
}

function OrderKpis({ data }: { data: Projection }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {kpis.map(({ key, label, icon: Icon, context }) => (
        <Card key={key} className="p-3.5">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-body font-medium">
              {data.orderLinks[key] ? <Link href={data.orderLinks[key]} className="inline-flex items-center gap-1 rounded-control hover:text-selected-foreground hover:underline">{label}<ArrowUpRight aria-hidden="true" className="size-3.5" /></Link> : label}
            </h2>
            <Icon aria-hidden="true" className="hidden size-4 shrink-0 text-muted-foreground sm:block" />
          </div>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums">{formatCount(data.counts[key])}</p>
          <p className="text-meta text-muted-foreground">{context}</p>
        </Card>
      ))}
    </div>
  );
}

function DashboardToolbar({ workspace, period, onPeriod, customize }: {
  workspace?: DemoWorkspace;
  period: Period;
  onPeriod?: (period: Period) => void;
  customize?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><h1 className="text-title font-semibold tracking-tight">Dashboard</h1><Badge tone="info">Synthetic data</Badge></div>
        <p className="text-body text-muted-foreground">{workspace ? `${workspace.name} · Snapshot ${snapshotLabel} CET` : "Loading workspace data"}</p>
      </div>
      <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
        <div className="w-full space-y-1 sm:w-50">
          <label htmlFor="dashboard-period" className="text-meta font-medium">Reporting period</label>
          <Select id="dashboard-period" value={period} disabled={!workspace} className="min-h-11 lg:min-h-control" onChange={(event) => {
            const value = event.target.value;
            if (value === "today" || value === "week" || value === "month") onPeriod?.(value);
          }}>
            {Object.entries(periods).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </Select>
          <p role="status" className="text-meta text-muted-foreground">{formatPeriod(period)} · {reportTimeZone}</p>
        </div>
        {customize}
      </div>
    </div>
  );
}

function WorkspaceDashboard({ workspace }: { workspace: DemoWorkspace }) {
  const preferences = usePersonalPreferences(workspace.id);
  const [period, setPeriod] = useState(preferences.defaultPeriod);
  const layout = preferences.dashboard;
  const access = dashboardAccess(workspace);
  const data = deriveDashboard(dashboardFixtures(workspace.dataWorkspaceId ?? workspace.id), access, period);
  const widgets = eligibleWidgets(layout, access).filter(({ id }) => !layout.hiddenWidgets.includes(id));
  const alertsVisible = widgets.some(({ id }) => id === "operational-alerts");

  function save(update: Partial<DashboardLayout>) {
    updatePersonalPreferences(workspace.id, (value) => ({ ...value, dashboard: { ...value.dashboard, ...update } }));
  }

  const content = {
    "order-kpis": <OrderKpis data={data} />,
    "transport-orders": <OrdersTable rows={data.rows} visibleColumns={visibleColumns(layout, access)} ordersHref={data.ordersHref}
      alertsVisible={alertsVisible} configuration={<CustomizeColumns key={workspace.id} layout={layout} access={access} onSave={save} />} />,
    "operational-alerts": <Alerts alerts={data.alerts} />,
    "upcoming-stops": <Upcoming upcoming={data.upcoming} />,
    "resource-availability": <ResourceAvailability resources={data.resources} />,
    "transport-activity": <ActivityChart chart={data.chart} />,
    "financial-summary": <FinancialSummary financials={data.financials} />,
    "recent-activity": <RecentActivity activity={data.activity} />,
  } satisfies Record<WidgetId, ReactNode>;

  return (
    <div className="min-w-0 space-y-4 sm:space-y-5">
      <DashboardToolbar workspace={workspace} period={period} onPeriod={setPeriod}
        customize={data.canReadOrders && <CustomizeDashboard key={workspace.id} layout={layout} access={access} onSave={save} />} />
      {!data.canReadOrders && <Card><DashboardEmpty>Operational order information is unavailable in this demo workspace.</DashboardEmpty></Card>}
      {data.canReadOrders && !widgets.length && (
        <Card className="space-y-3 p-4">
          <h2 className="text-section font-semibold">All Dashboard widgets are hidden</h2>
          <Button variant="outline" onClick={() => save({
            widgetOrder: defaultDashboardLayout.widgetOrder, hiddenWidgets: defaultDashboardLayout.hiddenWidgets,
          })}>Restore default layout</Button>
        </Card>
      )}
      {widgetRows(widgets).map((row) => row.length === 1 ? (
        <div key={row[0].id} data-widget={row[0].id}>{content[row[0].id]}</div>
      ) : (
        <div key={row[0].id} className="grid min-w-0 items-start gap-4 xl:grid-cols-2">
          {row.map(({ id }) => <div key={id} data-widget={id} className="min-w-0">{content[id]}</div>)}
        </div>
      ))}
    </div>
  );
}

export function Dashboard() {
  const workspace = useHydratedDemoWorkspace();
  return workspace ? <WorkspaceDashboard workspace={workspace} /> : (
    <div className="min-w-0 space-y-4 sm:space-y-5">
      <DashboardToolbar period="today" />
      <OrdersTable rows={[]} loading />
    </div>
  );
}
