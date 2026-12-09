"use client";

import { Building2, Check, ChevronDown, ChevronRight, PanelLeftClose, PanelLeftOpen, Settings, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useId, useRef, useState, type ReactNode, type Ref } from "react";
import { Button, IconButton } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuItemIndicator, DropdownMenuLabel,
  DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { CommandCenter } from "./command-center";
import { Assistant } from "../assistant/assistant";
import { demoUser, demoWorkspaces, type DemoWorkspace } from "./demo-workspaces";
import { FavoriteToggle } from "./favorite-toggle";
import { dashboard, getDestination, settings } from "./navigation";
import { PersonalPreferencesForm } from "./personal-preferences";
import { QuickCreate } from "./quick-create";

function Breadcrumbs({ pathname }: { pathname: string }) {
  const entry = getDestination(pathname);
  const isDashboard = entry?.destination.id === dashboard.id;

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-meta text-muted-foreground">
        {!isDashboard && (
          <li><Link href={dashboard.href} className="rounded-control hover:text-foreground hover:underline">{dashboard.label}</Link></li>
        )}
        {entry?.ancestors.map(({ id, label }) => (
          <li key={id} className="inline-flex items-center gap-1.5">
            <ChevronRight aria-hidden="true" className="size-3 shrink-0" />
            <span>{label}</span>
          </li>
        ))}
        <li className="inline-flex items-center gap-1.5 font-semibold text-foreground">
          {!isDashboard && <ChevronRight aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />}
          <span aria-current="page">{entry?.destination.label ?? "Page not found"}</span>
        </li>
      </ol>
    </nav>
  );
}

function WorkspaceSwitcher({ workspace, onWorkspaceChange }: { workspace: DemoWorkspace; onWorkspaceChange: (id: string) => void }) {
  const heading = useId();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          aria-label={`Switch workspace, current ${workspace.name}`}
          className="min-h-11 w-40 min-w-0 shrink justify-start gap-1.5 px-2.5 sm:w-43 lg:min-h-control"
        >
          <Building2 aria-hidden="true" className="hidden text-muted-foreground sm:block" />
          <span className="min-w-0 flex-1 truncate text-start">{workspace.name}</span>
          <ChevronDown aria-hidden="true" className="text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" aria-labelledby={heading} collisionPadding={8} className="w-60" loop>
        <DropdownMenuLabel id={heading}>Switch workspace</DropdownMenuLabel>
        <p className="px-2.5 pb-2 text-meta text-muted-foreground">Synthetic companies · Preview</p>
        <DropdownMenuRadioGroup value={workspace.id} onValueChange={onWorkspaceChange}>
          {demoWorkspaces.map(({ id, name, role }) => (
            <DropdownMenuRadioItem
              key={id}
              value={id}
              textValue={name}
              className="gap-2.5 py-1.5 data-[state=checked]:bg-selected data-[state=checked]:text-selected-foreground"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-control bg-surface-secondary text-muted-foreground">
                <Building2 aria-hidden="true" />
              </span>
              <span className="grid min-w-0 flex-1">
                <span className="font-medium">{name}</span>
                <span className="text-meta text-muted-foreground">{role}</span>
              </span>
              <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center">
                <DropdownMenuItemIndicator><Check /></DropdownMenuItemIndicator>
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ProfileMenu({ workspace, onPreferences }: { workspace: DemoWorkspace; onPreferences: (returnTo: HTMLElement | null) => void }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const openingProfile = useRef(false);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton ref={trigger} label={`Profile menu for ${demoUser.name}`} variant="ghost" className="min-h-11 min-w-11 border-border lg:min-h-control lg:min-w-control">
          <span aria-hidden="true" className="grid size-7 place-items-center rounded-full bg-selected text-meta font-semibold text-selected-foreground">{demoUser.initials}</span>
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" aria-label="Demo profile" collisionPadding={8} onCloseAutoFocus={(event) => {
        if (!openingProfile.current) return;
        openingProfile.current = false;
        event.preventDefault();
        onPreferences(trigger.current);
      }}>
        <DropdownMenuLabel className="flex items-center gap-2.5 pb-1.5">
          <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-selected text-meta text-selected-foreground">{demoUser.initials}</span>
          <span className="min-w-0">
            <span className="block">{demoUser.name}</span>
            <span className="block text-meta font-normal text-muted-foreground">{workspace.role} · Demo profile</span>
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => { openingProfile.current = true; }}>
          <SlidersHorizontal aria-hidden="true" /> Preferences
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={settings.href}><Settings aria-hidden="true" /> {settings.label}</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function WorkspaceHeader({ pathname, workspace, ready, onWorkspaceChange, collapsed, onToggle, mobileToggle, desktopToggleRef }: {
  pathname: string;
  workspace: DemoWorkspace;
  ready: boolean;
  onWorkspaceChange: (id: string) => void;
  collapsed: boolean;
  onToggle: () => void;
  mobileToggle: ReactNode;
  desktopToggleRef: Ref<HTMLButtonElement>;
}) {
  const toggleLabel = collapsed ? "Expand sidebar" : "Collapse sidebar";
  const SidebarIcon = collapsed ? PanelLeftOpen : PanelLeftClose;
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const preferencesOrigin = useRef<HTMLElement | null>(null);
  const destination = getDestination(pathname)?.destination;

  function showPreferences(returnTo: HTMLElement | null) {
    preferencesOrigin.current = returnTo;
    setPreferencesOpen(true);
  }

  return (
    <header className="border-b border-border bg-surface">
      <div className="grid min-h-14 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1.5 px-3 py-1.5 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto] sm:gap-x-3 sm:px-5 lg:px-4">
        <div className="col-start-1 row-start-1">
          {mobileToggle}
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton ref={desktopToggleRef} label={toggleLabel} variant="ghost" className="hidden lg:inline-flex" aria-expanded={!collapsed} aria-controls="desktop-navigation" onClick={onToggle}>
                <SidebarIcon aria-hidden="true" />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent>{toggleLabel}</TooltipContent>
          </Tooltip>
        </div>
        <div className="col-span-2 col-start-1 row-start-2 flex min-w-0 items-center gap-1 py-0.5 sm:col-span-1 sm:col-start-2 sm:row-start-1">
          <Breadcrumbs pathname={pathname} />
          {ready && destination && <FavoriteToggle workspace={workspace} destinationId={destination.id} />}
        </div>
        <CommandCenter workspace={workspace} pathname={pathname} onPreferences={showPreferences} />
        <div className="col-span-2 col-start-2 row-start-1 flex min-w-0 items-center justify-end gap-1.5 sm:col-span-1 sm:col-start-4 sm:gap-2">
          {ready && <QuickCreate workspace={workspace} />}
          <Assistant workspace={workspace} ready={ready} />
          <WorkspaceSwitcher workspace={workspace} onWorkspaceChange={onWorkspaceChange} />
          <ProfileMenu workspace={workspace} onPreferences={showPreferences} />
        </div>
      </div>
      <Dialog open={preferencesOpen} onOpenChange={setPreferencesOpen}>
        <DialogContent onCloseAutoFocus={(event) => {
          event.preventDefault();
          preferencesOrigin.current?.focus({ preventScroll: true });
        }}>
          <DialogTitle>Profile and preferences</DialogTitle>
          <DialogDescription>Browser-local preferences for {workspace.name}.</DialogDescription>
          <dl className="grid gap-3 rounded-panel bg-surface-secondary p-3 text-body sm:grid-cols-2">
            <div><dt className="text-meta text-muted-foreground">Name</dt><dd className="font-medium">{demoUser.name}</dd></div>
            <div><dt className="text-meta text-muted-foreground">Role in {workspace.name}</dt><dd className="font-medium">{workspace.role}</dd></div>
          </dl>
          <PersonalPreferencesForm key={workspace.id} workspace={workspace} />
        </DialogContent>
      </Dialog>
    </header>
  );
}
