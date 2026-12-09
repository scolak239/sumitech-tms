"use client";

import { ChevronDown, Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { DemoWorkspace } from "./demo-workspaces";
import { availableQuickActions } from "./personalization";
import { getActiveDemoWorkspace } from "./preferences";

export function QuickCreate({ workspace }: { workspace: DemoWorkspace }) {
  const actions = availableQuickActions(workspace);
  if (!actions.length) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button aria-label="Create" variant="outline" className="min-h-11 min-w-11 gap-1 px-2.5 lg:min-h-control sm:min-w-0">
          <Plus aria-hidden="true" />
          <span className="hidden sm:inline">Create</span>
          <ChevronDown aria-hidden="true" className="hidden sm:block" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" aria-label="Quick Create" collisionPadding={8}>
        {actions.map(({ id, href, label, icon: Icon, availability }) => (
          <DropdownMenuItem key={id} asChild>
            <Link href={href} onNavigate={(event) => {
              const active = getActiveDemoWorkspace();
              if (active.id !== workspace.id || !availableQuickActions(active).some((action) => action.id === id)) event.preventDefault();
            }}>
              <Icon aria-hidden="true" /> {label}
              {availability === "preview" && <span className="ms-auto text-meta text-muted-foreground">Preview</span>}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
