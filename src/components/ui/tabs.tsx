"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Tabs = TabsPrimitive.Root;

export function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  return <TabsPrimitive.List {...props} data-slot="tabs-list" className={cn("inline-flex flex-wrap items-center gap-1 rounded-panel bg-surface-secondary p-1", className)} />;
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      {...props}
      data-slot="tabs-trigger"
      className={cn("min-h-8 rounded-control px-2.5 text-meta font-medium text-muted-foreground transition-colors hover:bg-hover data-[state=active]:bg-surface data-[state=active]:text-foreground data-[state=active]:shadow-panel pointer-coarse:min-h-control", className)}
    />
  );
}

export function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content {...props} data-slot="tabs-content" className={cn("min-w-0", className)} />;
}
