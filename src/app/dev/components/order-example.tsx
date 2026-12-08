"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, type TableColumn } from "@/components/ui/data-table";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, StatusIndicator, type StatusTone } from "@/components/ui/surface";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type SampleOrder = {
  id: string;
  origin: string;
  destination: string;
  pickup: string;
  equipment: string;
  status: string;
  tone: StatusTone;
  alert?: string;
  amount: number;
};

const orders: readonly SampleOrder[] = [
  { id: "TMS-1042", origin: "Ljubljana", destination: "Graz", pickup: "2026-12-10T07:30:00+01:00", equipment: "Curtainsider", status: "In Route", tone: "info", amount: 1240 },
  { id: "TMS-1043", origin: "Koper", destination: "Trieste", pickup: "2026-12-10T08:15:00+01:00", equipment: "Container", status: "Completed", tone: "success", amount: 580 },
  { id: "TMS-1044", origin: "Maribor", destination: "Vienna", pickup: "2026-12-10T09:00:00+01:00", equipment: "Box trailer", status: "In Transit", tone: "info", alert: "Expected delivery delay", amount: 870.50 },
  { id: "TMS-1045", origin: "Celje", destination: "Zagreb", pickup: "2026-12-10T11:30:00+01:00", equipment: "Refrigerated", status: "Draft", tone: "neutral", amount: 735 },
  { id: "TMS-1046", origin: "Novo Mesto", destination: "Villach", pickup: "2026-12-11T06:45:00+01:00", equipment: "Curtainsider", status: "Cancelled", tone: "error", amount: 1120 },
];

const pickupFormat = new Intl.DateTimeFormat("en-GB", {
  month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  timeZone: "Europe/Ljubljana",
});
const rateFormat = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });

function OrderPreview({ order }: { order: SampleOrder }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="link" size="small" className="-ms-2.5 font-semibold">{order.id}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Order {order.id}</DialogTitle>
        <DialogDescription>Synthetic transport record for component review.</DialogDescription>
        <dl className="grid gap-3 rounded-panel bg-surface-secondary p-3 text-body sm:grid-cols-2">
          <div>
            <dt className="text-meta text-muted-foreground">Route</dt>
            <dd>{order.origin} to {order.destination}</dd>
          </div>
          <div>
            <dt className="text-meta text-muted-foreground">Equipment</dt>
            <dd>{order.equipment}</dd>
          </div>
          <div>
            <dt className="text-meta text-muted-foreground">Status</dt>
            <dd><StatusIndicator tone={order.tone}>{order.status}</StatusIndicator></dd>
          </div>
          {order.alert && <div><dt className="text-meta text-muted-foreground">Alerts</dt><dd>{order.alert}</dd></div>}
          <div>
            <dt className="text-meta text-muted-foreground">Rate</dt>
            <dd className="tabular-nums">{rateFormat.format(order.amount)}</dd>
          </div>
        </dl>
        <div className="flex justify-end">
          <DialogClose asChild><Button variant="outline">Done</Button></DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}

const columns: readonly TableColumn<SampleOrder>[] = [
  { id: "order", header: "Order", cell: (order) => <OrderPreview order={order} /> },
  {
    id: "route",
    header: "Route",
    cell: (order) => (
      <span className="inline-flex items-center gap-2">
        <span>{order.origin}</span>
        <ArrowRight aria-hidden="true" className="size-3.5 text-muted-foreground" />
        <span className="sr-only">to</span>
        <span>{order.destination}</span>
      </span>
    ),
  },
  {
    id: "pickup",
    header: "Pickup (CET)",
    cell: (order) => <time dateTime={order.pickup} className="tabular-nums text-muted-foreground">{pickupFormat.format(new Date(order.pickup))}</time>,
  },
  { id: "equipment", header: "Equipment", cell: (order) => order.equipment },
  { id: "status", header: "Status", cell: (order) => <StatusIndicator tone={order.tone}>{order.status}</StatusIndicator> },
  { id: "alerts", header: "Alerts", cell: (order) => order.alert ? <StatusIndicator tone="warning">Needs attention</StatusIndicator> : <span className="text-muted-foreground">No alerts</span> },
  { id: "rate", header: "Rate", numeric: true, cell: (order) => <span className="font-medium">{rateFormat.format(order.amount)}</span> },
];

const table = { caption: "Synthetic transport orders", columns, rowKey: (order: SampleOrder) => order.id };

export function OrderExample() {
  return (
    <section id="table" aria-labelledby="table-heading" className="scroll-mt-5">
      <Card>
        <Tabs defaultValue="records">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5">
            <div>
              <h2 id="table-heading" className="text-section font-semibold">Transport orders</h2>
              <p className="mt-0.5 text-meta text-muted-foreground">{orders.length} synthetic orders</p>
            </div>
            <TabsList aria-label="Transport table examples">
              <TabsTrigger value="records">Orders</TabsTrigger>
              <TabsTrigger value="loading">Loading</TabsTrigger>
              <TabsTrigger value="empty">Empty</TabsTrigger>
            </TabsList>
          </div>
          <p className="px-4 pb-2 text-meta text-muted-foreground sm:hidden">Scroll the table to see all columns.</p>
          <TabsContent value="records" className="border-t border-border">
            <DataTable {...table} rows={orders} />
          </TabsContent>
          <TabsContent value="loading" className="border-t border-border">
            <DataTable {...table} rows={[]} loading loadingLabel="Loading sample orders" />
          </TabsContent>
          <TabsContent value="empty" className="border-t border-border">
            <DataTable {...table} rows={[]} emptyState={{ title: "No orders to display", description: "Transport orders will appear here when available." }} />
          </TabsContent>
        </Tabs>
      </Card>
    </section>
  );
}
