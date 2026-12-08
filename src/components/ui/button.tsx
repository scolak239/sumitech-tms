import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control border border-transparent text-body font-medium transition-colors disabled:cursor-not-allowed disabled:border-transparent disabled:bg-disabled disabled:text-disabled-foreground [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed",
        secondary: "bg-surface-secondary text-foreground hover:bg-hover active:bg-selected",
        outline: "border-control-border bg-surface text-foreground hover:bg-hover active:bg-selected",
        ghost: "text-foreground hover:bg-hover active:bg-selected",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive-hover active:bg-destructive-pressed",
        link: "text-selected-foreground hover:underline underline-offset-4",
      },
      size: {
        default: "min-h-control px-3.5",
        small: "min-h-8 px-2.5 pointer-coarse:min-h-control",
        icon: "min-h-control min-w-control",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { loading?: boolean };

export function Button({
  className,
  variant,
  size,
  type = "button",
  disabled,
  loading,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      data-slot="button"
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || props["aria-busy"]}
      className={cn(buttonVariants({ variant, size }), className)}
    >
      {loading && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
      {children}
    </button>
  );
}

export function IconButton({
  label,
  variant = "outline",
  ...props
}: Omit<ButtonProps, "size" | "aria-label"> & { label: string }) {
  return <Button {...props} aria-label={label} size="icon" variant={variant} />;
}
