"use client";

import { useTheme } from "next-themes";
import { useId, useSyncExternalStore } from "react";
import {
  getDefaultDensity,
  getDensity,
  normalizeDensity,
  setDensity,
  subscribeToDensity,
} from "@/lib/density";
import { Label, Select } from "./ui/fields";

const subscribeToMount = () => () => {};
const mounted = () => true;
const server = () => false;

export function ThemeSelect() {
  const id = useId();
  const ready = useSyncExternalStore(subscribeToMount, mounted, server);
  const { theme, setTheme } = useTheme();

  return (
    <div className="grid min-w-32 flex-1 gap-1">
      <Label htmlFor={id} className="text-meta text-muted-foreground">Theme</Label>
      <Select
        id={id}
        disabled={!ready}
        value={(ready && theme) || "system"}
        onChange={(event) => {
          const value = event.target.value;
          if (value === "light" || value === "dark" || value === "system") setTheme(value);
        }}
      >
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </Select>
    </div>
  );
}

export function DensitySelect() {
  const id = useId();
  const density = useSyncExternalStore(subscribeToDensity, getDensity, getDefaultDensity);

  return (
    <div className="grid min-w-34 flex-1 gap-1">
      <Label htmlFor={id} className="text-meta text-muted-foreground">Density</Label>
      <Select id={id} value={density} onChange={(event) => setDensity(normalizeDensity(event.target.value))}>
        <option value="comfortable">Comfortable</option>
        <option value="compact">Compact</option>
      </Select>
    </div>
  );
}
