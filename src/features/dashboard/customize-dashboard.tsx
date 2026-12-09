"use client";

import { Columns3, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { ReorderButtons } from "@/components/reorder-buttons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/fields";
import { cn } from "@/lib/utils";
import { movePreference } from "../workspace/personalization";
import type { dashboardAccess } from "./model";
import { defaultDashboardLayout, eligibleColumns, eligibleWidgets, widgetRows, type ColumnId, type DashboardLayout } from "./presentation";

type Props = {
  layout: DashboardLayout;
  access: ReturnType<typeof dashboardAccess>;
  onSave: (update: Partial<DashboardLayout>) => void;
};

function LayoutForm({ layout, access, onSave }: Props) {
  const [draft, setDraft] = useState(layout);
  const [announcement, setAnnouncement] = useState("");
  const widgets = eligibleWidgets(draft, access);
  const preview = widgetRows(widgets.filter(({ id }) => !draft.hiddenWidgets.includes(id)));

  return (
    <>
      <DialogTitle>Customize Dashboard</DialogTitle>
      <DialogDescription>Choose and reorder widgets for this workspace. Hiding Operational Alerts leaves the underlying alerts open.</DialogDescription>
      <div className="grid items-start gap-4 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <ol aria-label="Dashboard widgets" className="min-w-0 divide-y divide-border rounded-panel border border-border px-2">
          {widgets.map(({ id, label }, index) => (
            <li key={id} className="flex items-center justify-between gap-1">
              <label className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-control px-1 text-body">
                <Checkbox checked={!draft.hiddenWidgets.includes(id)} onChange={(event) => {
                  const checked = event.target.checked;
                  setDraft((value) => ({
                    ...value, hiddenWidgets: checked ? value.hiddenWidgets.filter((item) => item !== id) : [...value.hiddenWidgets, id],
                  }));
                }} />
                <span className="min-w-0 break-words">{label}</span>
              </label>
              <ReorderButtons label={label} index={index} length={widgets.length} onMove={(direction) => {
                setDraft((value) => ({ ...value, widgetOrder: movePreference(value.widgetOrder, widgets.map((widget) => widget.id), id, direction) }));
                setAnnouncement(`${label} moved to position ${index + direction + 1}.`);
              }} />
            </li>
          ))}
        </ol>
        <section aria-label="Dashboard layout preview" className="space-y-2 rounded-panel border border-border bg-surface-secondary p-3">
          <h3 className="text-body font-medium">Layout preview</h3>
          {preview.length ? preview.map((row) => (
            <div key={row[0].id} className={cn("grid gap-1", row.length === 2 && "grid-cols-2")}>
              {row.map(({ id, label }) => (
                <div key={id} className="min-w-0 rounded-control border border-border bg-surface p-1.5 text-meta leading-4 text-foreground [overflow-wrap:anywhere]">{label}</div>
              ))}
            </div>
          )) : <p className="text-meta text-muted-foreground">No widgets selected.</p>}
        </section>
      </div>
      <p role="status" className="sr-only">{announcement}</p>
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="link" className="me-auto" onClick={() => {
          setDraft((value) => ({ ...value, widgetOrder: defaultDashboardLayout.widgetOrder, hiddenWidgets: defaultDashboardLayout.hiddenWidgets }));
          setAnnouncement("Default widget layout previewed.");
        }}>Reset to default</Button>
        <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
        <DialogClose asChild><Button onClick={() => onSave({ widgetOrder: draft.widgetOrder, hiddenWidgets: draft.hiddenWidgets })}>Save layout</Button></DialogClose>
      </div>
    </>
  );
}

export function CustomizeDashboard(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="min-h-11 lg:min-h-control"><SlidersHorizontal aria-hidden="true" /> Customize Dashboard</Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl">{open && <LayoutForm {...props} />}</DialogContent>
    </Dialog>
  );
}

function ColumnForm({ layout, access, onSave }: Props) {
  const [hidden, setHidden] = useState(layout.hiddenColumns);
  const [announcement, setAnnouncement] = useState("");
  function setVisible(id: ColumnId, visible: boolean) {
    setHidden((value) => visible ? value.filter((column) => column !== id) : [...value, id]);
  }

  return (
    <>
      <DialogTitle>Customize columns</DialogTitle>
      <DialogDescription>Choose which columns appear in Transport Orders.</DialogDescription>
      <fieldset className="divide-y divide-border rounded-panel border border-border px-3">
        <legend className="sr-only">Transport Orders columns</legend>
        {eligibleColumns(access).map((column) => (
          <label key={column.id} className="flex min-h-11 items-center gap-2.5 rounded-control text-body">
            <Checkbox disabled={"required" in column} checked={"required" in column || !hidden.includes(column.id)}
              onChange={(event) => setVisible(column.id, event.target.checked)} />
            <span>{column.label}</span>
            {"required" in column && <span className="ms-auto text-meta text-muted-foreground">Always visible</span>}
          </label>
        ))}
      </fieldset>
      <p role="status" className="sr-only">{announcement}</p>
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="link" className="me-auto" onClick={() => {
          setHidden(defaultDashboardLayout.hiddenColumns);
          setAnnouncement("Default columns selected.");
        }}>Reset to default</Button>
        <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
        <DialogClose asChild><Button onClick={() => onSave({ hiddenColumns: hidden })}>Save columns</Button></DialogClose>
      </div>
    </>
  );
}

export function CustomizeColumns(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="small" className="min-h-11 lg:min-h-control" aria-label="Customize columns"><Columns3 aria-hidden="true" /> Columns</Button>
      </DialogTrigger>
      <DialogContent>{open && <ColumnForm {...props} />}</DialogContent>
    </Dialog>
  );
}
