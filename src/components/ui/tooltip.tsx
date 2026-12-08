"use client";

import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Tooltip = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;
export const TooltipProvider = TooltipPrimitive.Provider;

export function TooltipContent({ className, sideOffset = 6, ...props }: ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        {...props}
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn("z-50 max-w-64 rounded-control bg-foreground px-2.5 py-1.5 text-meta text-background shadow-panel", className)}
      />
    </TooltipPrimitive.Portal>
  );
}
