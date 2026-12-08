import { CircleHelp, LayoutDashboard } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Badge, Card, CardContent } from "@/components/ui/surface";
import { dashboardPath, modules, type Destination } from "./navigation";

export function WorkspacePlaceholder({ destination }: { destination: Destination }) {
  const Icon = destination.icon;
  const delivery = modules[destination.module];

  return (
    <>
      <h1 className="text-title font-semibold tracking-tight">{destination.label}</h1>
      <p className="mt-1 text-body text-muted-foreground">{destination.description}</p>
      <Card className="mt-5">
        <CardContent className="flex items-start gap-3 sm:gap-4">
          <div className="grid size-10 shrink-0 place-items-center rounded-control bg-surface-secondary text-muted-foreground">
            <Icon aria-hidden="true" className="size-5" />
          </div>
          <div className="min-w-0">
            <Badge tone="info">Preview</Badge>
            <p className="mt-2 text-body">
              {destination.id === "dashboard"
                ? "Operational widgets and transport order summaries are planned for M02.5."
                : destination.id === "settings"
                  ? "Theme and density are available from the profile menu. Account and company settings follow in later milestones."
                  : `Implementation is planned for ${delivery}.`}
            </p>
          </div>
        </CardContent>
      </Card>
    </>
  );
}

export function WorkspaceUnavailable({ title, description }: { title: string; description: string }) {
  return (
    <>
      <h1 className="text-title font-semibold tracking-tight">{title}</h1>
      <Card className="mt-5">
        <CardContent className="flex items-start gap-3 sm:gap-4">
          <CircleHelp aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
          <div className="min-w-0">
            <p className="text-body">{description}</p>
            <Link href={dashboardPath} className={buttonVariants({ variant: "outline", className: "mt-4 max-w-full" })}>
              <LayoutDashboard aria-hidden="true" /> Go to Dashboard
            </Link>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
