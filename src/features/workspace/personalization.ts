import { defaultDashboardLayout, normalizeDashboardLayout, type DashboardLayout } from "../dashboard/presentation";
import { periods, type Period } from "../dashboard/model";
import { isVisibleInDemo, type DemoWorkspace } from "./demo-workspaces";
import { dashboard, dashboardPath, destinations, getDestinationById } from "./navigation";

export type PersonalPreferences = {
  version: 1;
  favoriteIds: readonly string[];
  showFavorites: boolean;
  showRecents: boolean;
  landingId: string;
  defaultPeriod: Period;
  dashboard: DashboardLayout;
};

export const defaultPersonalPreferences: PersonalPreferences = {
  version: 1,
  favoriteIds: [],
  showFavorites: true,
  showRecents: true,
  landingId: dashboard.id,
  defaultPeriod: "today",
  dashboard: defaultDashboardLayout,
};

export function preferenceKey(userId: string, workspaceId: string) {
  return `sumitech-personalization:${userId}:${workspaceId}`;
}

export function parsePersonalPreferences(raw: string | null): PersonalPreferences {
  if (!raw || raw.length > 8192) return defaultPersonalPreferences;
  try {
    const saved: unknown = JSON.parse(raw);
    if (!saved || typeof saved !== "object" || !("version" in saved) || saved.version !== 1) return defaultPersonalPreferences;
    const value = saved as Record<string, unknown>;
    const favoriteIds = Array.isArray(value.favoriteIds)
      ? [...new Set(value.favoriteIds.filter((id): id is string => typeof id === "string" && Boolean(getDestinationById(id)?.favoriteEligible)))]
      : [];
    return {
      version: 1,
      favoriteIds,
      showFavorites: typeof value.showFavorites === "boolean" ? value.showFavorites : true,
      showRecents: typeof value.showRecents === "boolean" ? value.showRecents : true,
      landingId: typeof value.landingId === "string" && getDestinationById(value.landingId) ? value.landingId : dashboard.id,
      defaultPeriod: typeof value.defaultPeriod === "string" && Object.hasOwn(periods, value.defaultPeriod) ? value.defaultPeriod as Period : "today",
      dashboard: normalizeDashboardLayout(value.dashboard),
    };
  } catch {
    return defaultPersonalPreferences;
  }
}

export function eligibleFavorite(id: string, workspace: DemoWorkspace) {
  const destination = getDestinationById(id);
  return destination?.favoriteEligible && isVisibleInDemo(destination, workspace) ? destination : undefined;
}

export function visibleFavorites(ids: readonly string[], workspace: DemoWorkspace) {
  return [...new Set(ids)].flatMap((id) => eligibleFavorite(id, workspace) ?? []);
}

export function toggleFavorite(ids: readonly string[], id: string, workspace: DemoWorkspace) {
  if (!eligibleFavorite(id, workspace)) return ids;
  return ids.includes(id) ? ids.filter((entry) => entry !== id) : [...ids, id];
}

export function movePreference<Id extends string>(
  order: readonly Id[], eligible: readonly Id[], id: Id, direction: -1 | 1,
): readonly Id[] {
  const position = eligible.indexOf(id);
  const neighbor = position === -1 ? undefined : eligible[position + direction];
  if (neighbor === undefined) return order;
  const from = order.indexOf(id);
  const to = order.indexOf(neighbor);
  if (from === -1 || to === -1) return order;
  const next = [...order];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}

export function landingDestinations(workspace: DemoWorkspace) {
  return destinations.flatMap(({ destination }) => !destination.quickAction && isVisibleInDemo(destination, workspace) ? [destination] : []);
}

export function resolveWorkspaceEntry(workspace: DemoWorkspace, landingId: string, explicitPath?: string) {
  return explicitPath ?? landingDestinations(workspace).find(({ id }) => id === landingId)?.href ?? dashboardPath;
}

export function availableQuickActions(workspace: DemoWorkspace) {
  return destinations.flatMap(({ destination }) => destination.quickAction && isVisibleInDemo(destination, workspace) ? [destination] : []);
}
