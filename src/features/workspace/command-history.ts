"use client";

import { useEffect, useSyncExternalStore } from "react";
import { browserPreference } from "./browser-preference";
import { demoUser } from "./demo-workspaces";
import { getDestinationById } from "./navigation";
import { getActiveDemoWorkspace } from "./preferences";

const limit = 6;

export function parseRecentIds(raw: string | null, eligible?: ReadonlySet<string>) {
  if (!raw || raw.length > 4096) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const unique = new Set<string>();
    for (const id of parsed) {
      if (typeof id === "string" && (eligible ? eligible.has(id) : getDestinationById(id))) unique.add(id);
      if (unique.size === limit) break;
    }
    return [...unique];
  } catch {
    return [];
  }
}

const stores = new Map<string, ReturnType<typeof browserPreference<string[]>>>();

export function recentDestinationStore(userId: string, workspaceId: string) {
  const key = `sumitech-command-recents:v1:${userId}:${workspaceId}`;
  const existing = stores.get(key);
  if (existing) return existing;
  const store = browserPreference(key, parseRecentIds);
  stores.set(key, store);
  return store;
}

export function recordRecentDestination(ids: readonly string[], currentId: string, eligible: ReadonlySet<string>) {
  return [currentId, ...ids.filter((id) => id !== currentId && eligible.has(id))].slice(0, limit);
}

export function useRecentDestinations(workspaceId: string, currentId: string | undefined, eligible: ReadonlySet<string>, showRecents: boolean) {
  const store = recentDestinationStore(demoUser.id, workspaceId);
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);

  useEffect(() => {
    if (!currentId || !eligible.has(currentId) || getActiveDemoWorkspace().id !== workspaceId) return;
    const previous = store.getSnapshot();
    const next = recordRecentDestination(previous, currentId, eligible);
    if (next.length !== previous.length || next.some((id, index) => id !== previous[index])) store.set(next);
  }, [store, workspaceId, currentId, eligible]);

  return showRecents ? snapshot.filter((id) => eligible.has(id)) : [];
}
