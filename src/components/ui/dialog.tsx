"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { IconButton } from "./button";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({ className, children, overlay = true, closeLabel = "Close dialog", ...props }: ComponentProps<typeof DialogPrimitive.Content> & {
  overlay?: boolean;
  closeLabel?: string;
}) {
  return (
    <DialogPrimitive.Portal>
      {overlay && <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-scrim" />}
      <DialogPrimitive.Content
        {...props}
        data-slot="dialog-content"
        className={cn("fixed start-1/2 top-1/2 z-50 grid max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-3 overflow-y-auto rounded-overlay border border-border bg-elevated p-5 text-foreground shadow-overlay rtl:translate-x-1/2", className)}
      >
        {children}
        <DialogPrimitive.Close asChild>
          <IconButton label={closeLabel} variant="ghost" className="absolute end-2 top-2">
            <X aria-hidden="true" />
          </IconButton>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DialogTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title {...props} className={cn("pe-9 text-section font-semibold", className)} />;
}

export function DialogDescription({ className, ...props }: ComponentProps<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description {...props} className={cn("text-body text-muted-foreground", className)} />;
}
