"use client";

import { useSyncExternalStore } from "react";
import { browserPreference } from "./browser-preference";
import { demoUser, getDemoWorkspace } from "./demo-workspaces";
import { parsePersonalPreferences, preferenceKey, type PersonalPreferences } from "./personalization";

const workspace = browserPreference("sumitech-demo-workspace", (id) => getDemoWorkspace(id).id, String);
const sidebar = browserPreference("sumitech-sidebar", (value) => value === "collapsed" ? "collapsed" : "expanded", String);
const personalStores = new Map<string, ReturnType<typeof browserPreference<PersonalPreferences>>>();

export function personalPreferenceStore(userId: string, workspaceId: string) {
  const key = preferenceKey(userId, workspaceId);
  const existing = personalStores.get(key);
  if (existing) return existing;
  const store = browserPreference(key, parsePersonalPreferences);
  personalStores.set(key, store);
  return store;
}

export function usePersonalPreferences(workspaceId: string) {
  const store = personalPreferenceStore(demoUser.id, workspaceId);
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}

export function updatePersonalPreferences(workspaceId: string, change: (value: PersonalPreferences) => PersonalPreferences) {
  if (getActiveDemoWorkspace().id === workspaceId) personalPreferenceStore(demoUser.id, workspaceId).update(change);
}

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
