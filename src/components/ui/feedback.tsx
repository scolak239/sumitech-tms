import { CircleAlert, Inbox } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Separator({ className, ...props }: ComponentProps<"hr">) {
  return <hr {...props} data-slot="separator" className={cn("h-px border-0 bg-border", className)} />;
}

export function Skeleton({ className, ...props }: ComponentProps<"span">) {
  return <span {...props} aria-hidden="true" data-slot="skeleton" className={cn("block h-3 rounded-badge bg-disabled motion-safe:animate-pulse", className)} />;
}

type StateProps = {
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
};

export function EmptyState({ title, description, action, className }: StateProps) {
  return (
    <div data-slot="empty-state" className={cn("grid justify-items-center gap-2 px-4 py-8 text-center", className)}>
      <Inbox aria-hidden="true" className="size-6 text-muted-foreground" />
      <p className="text-body font-semibold">{title}</p>
      <p className="max-w-sm text-meta text-muted-foreground">{description}</p>
      {action}
    </div>
  );
}

export function ErrorState({ title, description, action, className }: StateProps) {
  return (
    <div data-slot="error-state" className={cn("flex items-start gap-3 rounded-control bg-status-error p-3 text-status-error-foreground", className)}>
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">
        <p className="text-body font-semibold">{title}</p>
        <p className="mt-0.5 text-meta">{description}</p>
        {action && <div className="mt-2">{action}</div>}
      </div>
    </div>
  );
}
