"use client";

import { useId, useState } from "react";
import { DensitySelect, ThemeSelect } from "@/components/display-preferences";
import { ReorderButtons } from "@/components/reorder-buttons";
import { Button } from "@/components/ui/button";
import { Label, Select, Switch } from "@/components/ui/fields";
import { periods, type Period } from "../dashboard/model";
import { recentDestinationStore } from "./command-history";
import { demoUser, type DemoWorkspace } from "./demo-workspaces";
import { landingDestinations, movePreference, resolveWorkspaceEntry, visibleFavorites } from "./personalization";
import { getActiveDemoWorkspace, updatePersonalPreferences, usePersonalPreferences } from "./preferences";

export function PersonalPreferencesForm({ workspace }: { workspace: DemoWorkspace }) {
  const preferences = usePersonalPreferences(workspace.id);
  const destinations = landingDestinations(workspace);
  const favorites = visibleFavorites(preferences.favoriteIds, workspace);
  const landingPath = resolveWorkspaceEntry(workspace, preferences.landingId);
  const landing = destinations.find(({ href }) => href === landingPath)?.id ?? "";
  const [announcement, setAnnouncement] = useState("");
  const landingId = useId();
  const periodId = useId();

  function moveFavorite(id: string, label: string, position: number, direction: -1 | 1) {
    updatePersonalPreferences(workspace.id, (value) => ({
      ...value,
      favoriteIds: movePreference(value.favoriteIds, visibleFavorites(value.favoriteIds, getActiveDemoWorkspace()).map((item) => item.id), id, direction),
    }));
    setAnnouncement(`${label} moved to position ${position + direction + 1}.`);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3"><ThemeSelect /><DensitySelect /></div>
      <div className="grid gap-3 border-t border-border pt-3 sm:grid-cols-2">
        <div className="min-w-0 space-y-1">
          <Label htmlFor={landingId}>Default landing page</Label>
          <Select id={landingId} value={landing} onChange={(event) => {
            const id = event.target.value;
            updatePersonalPreferences(workspace.id, (value) =>
              landingDestinations(getActiveDemoWorkspace()).some((destination) => destination.id === id) ? { ...value, landingId: id } : value);
          }}>
            {destinations.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </Select>
        </div>
        <div className="min-w-0 space-y-1">
          <Label htmlFor={periodId}>Default reporting period</Label>
          <Select id={periodId} value={preferences.defaultPeriod} onChange={(event) => {
            const period = event.target.value;
            if (Object.hasOwn(periods, period)) updatePersonalPreferences(workspace.id, (value) => ({ ...value, defaultPeriod: period as Period }));
          }}>
            {Object.entries(periods).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </Select>
        </div>
      </div>
      <p className="text-meta text-muted-foreground">These defaults apply the next time you open the workspace or Dashboard.</p>
      <div className="grid gap-1">
        <Switch label="Show Favorites in sidebar" checked={preferences.showFavorites} onChange={(event) => {
          const checked = event.target.checked;
          updatePersonalPreferences(workspace.id, (value) => ({ ...value, showFavorites: checked }));
        }} />
        <Switch label="Show recent pages in Command Center" checked={preferences.showRecents} onChange={(event) => {
          const checked = event.target.checked;
          updatePersonalPreferences(workspace.id, (value) => ({ ...value, showRecents: checked }));
        }} />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="text-meta text-muted-foreground">Recent pages are still recorded when hidden.</p>
          <Button variant="link" size="small" onClick={() => {
            if (getActiveDemoWorkspace().id !== workspace.id) return;
            recentDestinationStore(demoUser.id, workspace.id).set([]);
            setAnnouncement("Recent pages cleared.");
          }}>Clear recent pages</Button>
        </div>
      </div>
      <details className="rounded-panel border border-border px-3 py-2">
        <summary className="cursor-pointer rounded-control py-1 text-body font-medium">Manage Favorites</summary>
        {favorites.length ? (
          <ol className="mt-1 divide-y divide-border">
            {favorites.map(({ id, label }, index) => (
              <li key={id} className="flex min-w-0 items-center justify-between gap-2 py-1 text-body">
                <span className="min-w-0 break-words">{label}</span>
                <ReorderButtons label={label} index={index} length={favorites.length} onMove={(direction) => moveFavorite(id, label, index, direction)} />
              </li>
            ))}
          </ol>
        ) : <p className="py-2 text-meta text-muted-foreground">Use the star beside a page name to add a favorite.</p>}
      </details>
      <details className="rounded-panel border border-border px-3 py-2">
        <summary className="cursor-pointer rounded-control py-1 text-body font-medium">Keyboard shortcuts</summary>
        <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 py-1 text-meta">
          <dt><kbd>Ctrl+K</kbd> / <kbd>⌘K</kbd></dt><dd>Open Command Center on Windows/Linux or macOS</dd>
          <dt><kbd>↑</kbd> / <kbd>↓</kbd></dt><dd>Move between command results</dd>
          <dt><kbd>Enter</kbd></dt><dd>Open the selected command</dd>
          <dt><kbd>Esc</kbd></dt><dd>Close the menu or dialog</dd>
        </dl>
      </details>
      <p role="status" className="sr-only">{announcement}</p>
    </div>
  );
}
