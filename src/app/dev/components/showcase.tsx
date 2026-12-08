"use client";

import Link from "next/link";
import { Info, MoreHorizontal, Plus, Route } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DensitySelect, ThemeSelect } from "@/components/display-preferences";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, IconButton } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ErrorState } from "@/components/ui/feedback";
import { Toaster } from "@/components/ui/sonner";
import { Badge, Card, CardContent, CardHeader, CardTitle, StatusIndicator } from "@/components/ui/surface";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { FormExample } from "./form-example";
import { OrderExample } from "./order-example";

const sections = [
  { id: "table", label: "Transport table" },
  { id: "controls", label: "Controls" },
  { id: "forms", label: "Forms" },
  { id: "feedback", label: "Feedback" },
  { id: "overlays", label: "Overlays" },
];

function ControlsExample() {
  return (
    <section id="controls" aria-labelledby="controls-heading" className="scroll-mt-5">
      <h2 id="controls-heading" className="mb-3 text-section font-semibold">Controls</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Buttons</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap items-center gap-2">
            <Button onClick={() => toast.success("Sample action confirmed")}><Plus aria-hidden="true" />Primary action</Button>
            <Button variant="secondary" onClick={() => toast("Secondary action selected")}>Secondary</Button>
            <Button variant="outline" onClick={() => toast("Outline action selected")}>Outline</Button>
            <Button variant="ghost" onClick={() => toast("Ghost action selected")}>Ghost</Button>
            <Button disabled>Unavailable</Button>
            <Button loading>Working</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Badges, statuses, and alerts</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap items-center gap-2">
            <Badge>Internal reference</Badge>
            <StatusIndicator>Draft</StatusIndicator>
            <StatusIndicator tone="info">In Route</StatusIndicator>
            <StatusIndicator tone="success">Completed</StatusIndicator>
            <StatusIndicator tone="warning">Needs attention</StatusIndicator>
            <StatusIndicator tone="error">Cancelled</StatusIndicator>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function FeedbackExample() {
  const [failed, setFailed] = useState(true);

  return (
    <section id="feedback" aria-labelledby="feedback-heading" className="scroll-mt-5">
      <h2 id="feedback-heading" className="mb-3 text-section font-semibold">Feedback</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Recoverable error</CardTitle></CardHeader>
          <CardContent>
            {failed ? (
              <ErrorState
                title="Dispatch note unavailable"
                description="Retry to load the sample note."
              />
            ) : (
              <p role="status" className="rounded-control bg-status-success p-3 text-body font-medium text-status-success-foreground">
                Sample note loaded.
              </p>
            )}
            <Button className="mt-3" variant="outline" size="small" onClick={() => setFailed(!failed)}>
              {failed ? "Retry" : "Show error"}
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Notifications</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => toast.success("Sample order checked", { description: "The reference and equipment are valid." })}>Success toast</Button>
            <Button variant="outline" onClick={() => toast.error("Sample check failed", { description: "Review the order reference and try again." })}>Error toast</Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function OverlaysExample() {
  return (
    <section id="overlays" aria-labelledby="overlays-heading" className="scroll-mt-5">
      <h2 id="overlays-heading" className="mb-3 text-section font-semibold">Overlays</h2>
      <Card>
        <CardContent className="flex flex-wrap items-center gap-2">
          <Dialog>
            <DialogTrigger asChild><Button variant="outline">Open dialog</Button></DialogTrigger>
            <DialogContent>
              <DialogTitle>Dispatch note</DialogTitle>
              <DialogDescription>Sample instruction for this preview.</DialogDescription>
              <p className="rounded-panel bg-surface-secondary p-3 text-body">Use loading bay 2. Check in 15 minutes before pickup.</p>
              <div className="flex justify-end"><DialogClose asChild><Button>Done</Button></DialogClose></div>
            </DialogContent>
          </Dialog>
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="destructive">Discard sample</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogTitle>Discard sample note?</AlertDialogTitle>
              <AlertDialogDescription>This confirmation uses a temporary demonstration state.</AlertDialogDescription>
              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => toast.success("Sample discard confirmed")}>Confirm discard</AlertDialogAction>
              </div>
            </AlertDialogContent>
          </AlertDialog>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <IconButton label="Sample actions"><MoreHorizontal aria-hidden="true" /></IconButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem onSelect={() => toast("Sample information")}>Show information</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => toast.success("Sample action complete")}>Show success</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem disabled>Export orders</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton label="Keyboard help" variant="ghost"><Info aria-hidden="true" /></IconButton>
            </TooltipTrigger>
            <TooltipContent>Press Escape to dismiss an open dialog or menu.</TooltipContent>
          </Tooltip>
        </CardContent>
      </Card>
    </section>
  );
}

export function ComponentShowcase() {
  return (
    <TooltipProvider delayDuration={200}>
      <a href="#main-content" className="sr-only z-50 rounded-control bg-surface p-3 text-body focus:not-sr-only focus:absolute focus:start-4 focus:top-4">
        Skip to content
      </a>
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex min-h-14 max-w-[78rem] flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <Link href="/" className="inline-flex items-center gap-2.5 rounded-control text-body font-semibold">
            <span className="grid size-8 place-items-center rounded-control bg-primary text-primary-foreground">
              <Route aria-hidden="true" className="size-4" />
            </span>
            SumiTech TMS
          </Link>
          <Badge tone="info">Development preview</Badge>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-[78rem] px-4 pb-10 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-title font-semibold tracking-tight">Component showcase</h1>
            <p className="mt-1 text-body text-muted-foreground">Transport examples use synthetic data.</p>
          </div>
          <div className="flex w-full max-w-sm flex-wrap gap-3 md:w-auto">
            <ThemeSelect />
            <DensitySelect />
          </div>
        </div>
        <nav aria-label="Showcase sections" className="my-5 flex flex-wrap gap-x-4 gap-y-1 border-b border-border pb-2.5">
          {sections.map(({ id, label }) => (
            <a key={id} href={"#" + id} className="inline-flex min-h-8 items-center rounded-control text-meta font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline pointer-coarse:min-h-control">
              {label}
            </a>
          ))}
        </nav>
        <div className="grid grid-cols-1 gap-6">
          <OrderExample />
          <ControlsExample />
          <FormExample />
          <FeedbackExample />
          <OverlaysExample />
        </div>
      </main>
      <Toaster position="bottom-right" containerAriaLabel="Showcase notifications" />
    </TooltipProvider>
  );
}
