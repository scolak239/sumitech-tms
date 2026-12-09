"use client";

import { ChevronDown, Route, Star } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { dashboardPath, isNavigationGroup, type Destination, type NavigationGroup, type NavigationItem } from "./navigation";
import { eligibleFavorite } from "./personalization";
import { getActiveDemoWorkspace } from "./preferences";

const row = "relative flex min-h-11 w-full min-w-0 items-center gap-2.5 rounded-control text-start text-body outline-offset-[-2px] transition-colors hover:bg-hover focus-visible:bg-hover lg:min-h-control";
const activePage = "bg-selected font-semibold text-selected-foreground hover:bg-selected focus-visible:bg-selected before:absolute before:inset-y-2 before:start-0 before:w-0.5 before:rounded-full before:bg-focus";
const activeGroup = "font-semibold text-selected-foreground";

type NavigationProps = {
  pathname: string;
  activeAncestors: readonly string[];
  onNavigate?: () => void;
  favoriteLinks?: boolean;
};

function DestinationLink({ item, pathname, onNavigate, favoriteLinks, collapsed = false, nested = false }: Pick<NavigationProps, "pathname" | "onNavigate" | "favoriteLinks"> & {
  item: Destination;
  collapsed?: boolean;
  nested?: boolean;
}) {
  const active = pathname === item.href;
  const Icon = item.icon;
  const link = (
    <Link
      href={item.href}
      onNavigate={(event) => {
        if (favoriteLinks && !eligibleFavorite(item.id, getActiveDemoWorkspace())) event.preventDefault();
        else onNavigate?.();
      }}
      aria-label={collapsed ? item.label : undefined}
      aria-current={active ? "page" : undefined}
      className={cn(row, collapsed ? "justify-center" : "px-2.5", active ? activePage : nested ? "text-muted-foreground" : "font-medium")}
    >
      {!nested && <Icon aria-hidden="true" className="size-[1.125rem] shrink-0" />}
      {!collapsed && <span className="min-w-0 break-words">{item.label}</span>}
    </Link>
  );

  if (!collapsed) return link;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">{item.label}</TooltipContent>
    </Tooltip>
  );
}

function InlineGroup({ item, pathname, activeAncestors, nested, onNavigate }: NavigationProps & {
  item: NavigationGroup;
  nested: boolean;
}) {
  const id = useId();
  const [disclosure, setDisclosure] = useState<{ pathname: string; expanded: boolean }>();
  const active = activeAncestors.includes(item.id);
  const defaultExpanded = active || (item.id === "operations" && pathname === dashboardPath)
    || (item.id === "favorites" && item.children.length > 0);
  const expanded = disclosure && (item.id === "favorites" || disclosure.pathname === pathname) ? disclosure.expanded : defaultExpanded;
  const Icon = item.icon;

  return (
    <>
      <button
        type="button"
        className={cn(row, "px-2.5 font-medium", active && activeGroup)}
        aria-expanded={expanded}
        aria-controls={id}
        onClick={() => setDisclosure({ pathname, expanded: !expanded })}
      >
        <Icon aria-hidden="true" className={cn("shrink-0", nested ? "size-4" : "size-[1.125rem]")} />
        <span className="min-w-0 flex-1 break-words">{item.label}</span>
        {active && <span className="sr-only">(current section)</span>}
        <ChevronDown aria-hidden="true" className={cn("size-3.5 shrink-0 transition-transform", expanded && "rotate-180")} />
      </button>
      <ul id={id} hidden={!expanded} className="ms-4 my-0.5 space-y-0.5 border-s border-border ps-1.5">
        {item.id === "favorites" && !item.children.length && (
          <li className="px-2.5 py-2 text-meta text-muted-foreground">Use the star beside a page name to add it here.</li>
        )}
        {item.children.map((child) => (
          <li key={child.id}>
            {isNavigationGroup(child)
              ? <InlineGroup item={child} pathname={pathname} activeAncestors={activeAncestors} onNavigate={onNavigate} nested />
              : <DestinationLink item={child} pathname={pathname} onNavigate={onNavigate} favoriteLinks={item.id === "favorites"} nested />}
          </li>
        ))}
      </ul>
    </>
  );
}

function MenuEntries({ items, pathname, favoriteLinks }: { items: readonly NavigationItem[]; pathname: string; favoriteLinks?: boolean }) {
  return items.map((item) => {
    if (isNavigationGroup(item)) {
      return (
        <div key={item.id} role="group" aria-label={item.label}>
          <div className="px-2.5 pt-1.5 pb-0.5 text-meta font-semibold text-muted-foreground">{item.label}</div>
          <MenuEntries items={item.children} pathname={pathname} />
        </div>
      );
    }

    const active = pathname === item.href;
    return (
      <DropdownMenuItem key={item.id} asChild className={cn(active && "bg-selected font-semibold text-selected-foreground")}>
        <Link href={item.href} aria-current={active ? "page" : undefined} onNavigate={(event) => {
          if (favoriteLinks && !eligibleFavorite(item.id, getActiveDemoWorkspace())) event.preventDefault();
        }}>{item.label}</Link>
      </DropdownMenuItem>
    );
  });
}

function CollapsedGroup({ item, pathname, activeAncestors }: NavigationProps & { item: NavigationGroup }) {
  const active = activeAncestors.includes(item.id);
  const Icon = item.icon;

  return (
    <Tooltip>
      <DropdownMenu>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(row, "justify-center", active && activePage)}
              aria-label={active ? `${item.label}, current section` : item.label}
            >
              <Icon aria-hidden="true" className="size-[1.125rem]" />
            </button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <DropdownMenuContent side="right" align="start" sideOffset={12} aria-label={item.label}>
          {item.children.length
            ? <MenuEntries items={item.children} pathname={pathname} favoriteLinks={item.id === "favorites"} />
            : <p className="max-w-52 px-2.5 py-2 text-meta text-muted-foreground">Use the star beside a page name to add it here.</p>}
        </DropdownMenuContent>
      </DropdownMenu>
      <TooltipContent side="right">{item.label}</TooltipContent>
    </Tooltip>
  );
}

export function WorkspaceNavigation({ items, favorites, pathname, activeAncestors, collapsed = false, onNavigate, id }: NavigationProps & {
  items: readonly NavigationItem[];
  favorites?: readonly Destination[];
  collapsed?: boolean;
  id?: string;
}) {
  const favoriteGroup: NavigationGroup | undefined = favorites && { id: "favorites", label: "Favorites", icon: Star, children: favorites };
  const entries = favoriteGroup ? [items[0], favoriteGroup, ...items.slice(1)].filter(Boolean) : items;
  const active = favoriteGroup?.children.some((item) => !isNavigationGroup(item) && item.href === pathname)
    ? [...activeAncestors, favoriteGroup.id] : activeAncestors;
  return (
    <nav id={id} aria-label="Workspace navigation" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-2">
      <ul className="space-y-0.5">
        {entries.map((item) => (
          <li key={item.id}>
            {isNavigationGroup(item)
              ? collapsed
                ? <CollapsedGroup item={item} pathname={pathname} activeAncestors={active} />
                : <InlineGroup item={item} pathname={pathname} activeAncestors={active} onNavigate={onNavigate} nested={false} />
              : <DestinationLink item={item} pathname={pathname} onNavigate={onNavigate} collapsed={collapsed} />}
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function WorkspaceBrand({ collapsed }: { collapsed: boolean }) {
  return (
    <Link
      href={dashboardPath}
      aria-label={collapsed ? "SumiTech TMS" : undefined}
      className={cn("flex min-h-control min-w-0 items-center gap-2.5 rounded-control text-body font-semibold", collapsed ? "justify-center" : "px-2")}
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-control bg-primary text-primary-foreground">
        <Route aria-hidden="true" className="size-4" />
      </span>
      {!collapsed && <span>SumiTech TMS</span>}
    </Link>
  );
}
