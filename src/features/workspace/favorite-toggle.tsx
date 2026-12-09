"use client";

import { Star } from "lucide-react";
import { IconButton } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { DemoWorkspace } from "./demo-workspaces";
import { eligibleFavorite, toggleFavorite } from "./personalization";
import { getActiveDemoWorkspace, updatePersonalPreferences, usePersonalPreferences } from "./preferences";

export function FavoriteToggle({ workspace, destinationId }: { workspace: DemoWorkspace; destinationId: string }) {
  const { favoriteIds } = usePersonalPreferences(workspace.id);
  const page = eligibleFavorite(destinationId, workspace);
  if (!page) return null;
  const selected = favoriteIds.includes(page.id);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <IconButton label={`Favorite ${page.label}`} aria-pressed={selected} variant="ghost"
          className="pointer-coarse:min-h-11 pointer-coarse:min-w-11 aria-pressed:bg-selected aria-pressed:text-selected-foreground"
          onClick={() => updatePersonalPreferences(workspace.id, (value) => ({
            ...value, favoriteIds: toggleFavorite(value.favoriteIds, page.id, getActiveDemoWorkspace()),
          }))}>
          <Star aria-hidden="true" fill={selected ? "currentColor" : "none"} />
        </IconButton>
      </TooltipTrigger>
      <TooltipContent>{selected ? "Remove from Favorites" : "Add to Favorites"}</TooltipContent>
    </Tooltip>
  );
}
