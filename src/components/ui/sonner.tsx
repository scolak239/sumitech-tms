"use client";

import { useTheme } from "next-themes";
import type { CSSProperties } from "react";
import { Toaster as SonnerToaster, type ToasterProps } from "sonner";

export function Toaster(props: ToasterProps) {
  const { resolvedTheme } = useTheme();
  return (
    <SonnerToaster
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      closeButton
      style={{
        "--normal-bg": "var(--elevated)",
        "--normal-text": "var(--primary-text)",
        "--normal-border": "var(--control-border)",
        "--border-radius": "var(--radius-panel)",
      } as CSSProperties}
      {...props}
    />
  );
}
