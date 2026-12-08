import { Circle, CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div {...props} data-slot="card" className={cn("min-w-0 rounded-panel border border-border bg-surface text-foreground shadow-panel", className)} />;
}

export function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return <div {...props} data-slot="card-header" className={cn("px-4 pt-4 sm:px-5 sm:pt-5", className)} />;
}

export function CardTitle({ className, ...props }: ComponentProps<"h3">) {
  return <h3 {...props} data-slot="card-title" className={cn("text-body font-semibold", className)} />;
}

export function CardContent({ className, ...props }: ComponentProps<"div">) {
  return <div {...props} data-slot="card-content" className={cn("p-4 sm:p-5", className)} />;
}

const tones = {
  neutral: { className: "bg-status-neutral text-status-neutral-foreground", Icon: Circle },
  info: { className: "bg-status-info text-status-info-foreground", Icon: Info },
  success: { className: "bg-status-success text-status-success-foreground", Icon: CircleCheck },
  warning: { className: "bg-status-warning text-status-warning-foreground", Icon: TriangleAlert },
  error: { className: "bg-status-error text-status-error-foreground", Icon: CircleAlert },
};

export type StatusTone = keyof typeof tones;

type BadgeProps = ComponentProps<"span"> & { tone?: StatusTone };

export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return <span {...props} data-slot="badge" className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-badge px-2 py-0.5 text-meta font-medium", tones[tone].className, className)} />;
}

export function StatusIndicator({ tone = "neutral", children, ...props }: BadgeProps) {
  const { Icon } = tones[tone];
  return (
    <Badge {...props} tone={tone}>
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      {children}
    </Badge>
  );
}
