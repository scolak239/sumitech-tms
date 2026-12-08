"use client";

import { useSyncExternalStore } from "react";
import { getDemoWorkspace } from "./demo-workspaces";

function browserPreference<Value extends string>(key: string, normalize: (value: string | null) => Value) {
  const fallback = normalize(null);
  const listeners = new Set<() => void>();
  let temporaryValue: Value | undefined;

  function getSnapshot() {
    if (temporaryValue !== undefined) return temporaryValue;
    try {
      return normalize(window.localStorage.getItem(key));
    } catch {
      return fallback;
    }
  }

  function subscribe(listener: () => void) {
    function onStorage(event: StorageEvent) {
      if (event.key === key || event.key === null) {
        temporaryValue = undefined;
        listener();
      }
    }

    listeners.add(listener);
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  return {
    getSnapshot,
    getServerSnapshot: () => fallback,
    subscribe,
    set(value: Value) {
      try {
        window.localStorage.setItem(key, value);
        temporaryValue = undefined;
      } catch {
        temporaryValue = value;
      }
      listeners.forEach((listener) => listener());
    },
  };
}

const workspace = browserPreference("sumitech-demo-workspace", (id) => getDemoWorkspace(id).id);
const sidebar = browserPreference("sumitech-sidebar", (value) => value === "collapsed" ? "collapsed" : "expanded");

export function getActiveDemoWorkspace() {
  return getDemoWorkspace(workspace.getSnapshot());
}

export function useDemoWorkspace() {
  const id = useSyncExternalStore(workspace.subscribe, workspace.getSnapshot, workspace.getServerSnapshot);
  return [getDemoWorkspace(id), workspace.set] as const;
}

const noServerWorkspace = () => null;

export function useHydratedDemoWorkspace() {
  const id = useSyncExternalStore(workspace.subscribe, workspace.getSnapshot, noServerWorkspace);
  return id === null ? null : getDemoWorkspace(id);
}

export function useSidebarPresentation() {
  const presentation = useSyncExternalStore(sidebar.subscribe, sidebar.getSnapshot, sidebar.getServerSnapshot);
  return [presentation, sidebar.set] as const;
}
