import { ChevronDown } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const fieldClass =
  "w-full rounded-control border border-control-border bg-surface px-3 text-body text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:bg-disabled disabled:text-disabled-foreground aria-invalid:border-status-error-foreground";
const choiceClass = "size-4 shrink-0 accent-primary disabled:cursor-not-allowed";

export function Label({ className, ...props }: ComponentProps<"label">) {
  return <label {...props} data-slot="label" className={cn("text-body font-medium", className)} />;
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input {...props} data-slot="input" className={cn(fieldClass, "min-h-control", className)} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea {...props} data-slot="textarea" className={cn(fieldClass, "min-h-20 resize-y py-2", className)} />;
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return (
    <span className="relative block min-w-0">
      <select {...props} data-slot="select" className={cn(fieldClass, "min-h-control appearance-none pe-8", className)} />
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute end-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
    </span>
  );
}

type ChoiceProps = Omit<ComponentProps<"input">, "type">;

export function Checkbox({ className, ...props }: ChoiceProps) {
  return <input {...props} type="checkbox" data-slot="checkbox" className={cn(choiceClass, className)} />;
}

export function RadioGroup({ legend, className, children, ...props }: ComponentProps<"fieldset"> & { legend: ReactNode }) {
  return (
    <fieldset {...props} data-slot="radio-group" className={cn("min-w-0", className)}>
      <legend className="text-body font-medium">{legend}</legend>
      {children}
    </fieldset>
  );
}

export function Radio({ className, ...props }: ChoiceProps) {
  return <input {...props} type="radio" data-slot="radio" className={cn(choiceClass, className)} />;
}

export function Switch({ label, className, ...props }: ChoiceProps & { label: string }) {
  return (
    <label className={cn("inline-flex min-h-control cursor-pointer items-center gap-2.5 text-body has-disabled:cursor-not-allowed", className)}>
      <input {...props} data-slot="switch" type="checkbox" role="switch" className="peer sr-only" />
      <span
        aria-hidden="true"
        className="relative h-5 w-9 shrink-0 rounded-full border border-control-border bg-surface-secondary transition-colors before:absolute before:start-0.5 before:top-0.5 before:size-3.5 before:rounded-full before:bg-muted-foreground before:transition-transform peer-checked:border-primary peer-checked:bg-primary peer-checked:before:translate-x-4 peer-checked:before:bg-primary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus peer-disabled:bg-disabled peer-disabled:before:bg-disabled-foreground rtl:peer-checked:before:-translate-x-4"
      />
      <span>{label}</span>
    </label>
  );
}

export function FieldError({ className, ...props }: ComponentProps<"p">) {
  return <p {...props} data-slot="field-error" className={cn("text-meta text-status-error-foreground", className)} />;
}
