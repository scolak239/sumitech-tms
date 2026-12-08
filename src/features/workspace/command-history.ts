"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { demoUser } from "./demo-workspaces";
import { getActiveDemoWorkspace } from "./preferences";

const keyPrefix = `sumitech-command-recents:v1:${demoUser.id}:`;
const changeEvent = "sumitech-command-recents-change";
const limit = 6;
const memory = new Map<string, string>();

function read(key: string) {
  if (memory.has(key)) return memory.get(key) ?? "";
  try {
    return window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export function parseRecentIds(raw: string, eligible: ReadonlySet<string>) {
  if (!raw || raw.length > 4096) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];

  const unique = new Set<string>();
  for (const id of parsed) {
    if (typeof id === "string" && eligible.has(id)) unique.add(id);
    if (unique.size === limit) break;
  }
  return [...unique];
}

function subscribe(notify: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === null) memory.clear();
    else if (event.key.startsWith(keyPrefix)) memory.delete(event.key);
    else return;
    notify();
  }

  window.addEventListener("storage", onStorage);
  window.addEventListener(changeEvent, notify);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changeEvent, notify);
  };
}

const empty = () => "";

export function useRecentDestinations(workspaceId: string, currentId: string | undefined, eligible: ReadonlySet<string>) {
  const key = `${keyPrefix}${workspaceId}`;
  const snapshot = useSyncExternalStore(subscribe, useCallback(() => read(key), [key]), empty);

  useEffect(() => {
    if (!currentId || !eligible.has(currentId) || getActiveDemoWorkspace().id !== workspaceId) return;

    const previous = read(key);
    const ids = parseRecentIds(previous, eligible).filter((id) => id !== currentId);
    const next = JSON.stringify([currentId, ...ids].slice(0, limit));
    if (previous === next) return;

    try {
      window.localStorage.setItem(key, next);
      memory.delete(key);
    } catch {
      memory.set(key, next);
    }
    window.dispatchEvent(new Event(changeEvent));
  }, [key, workspaceId, currentId, eligible]);

  return parseRecentIds(snapshot, eligible);
}
