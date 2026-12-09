"use client";

import { Menu } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { IconButton } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { getDemoWorkspace, isVisibleInDemo, visibleNavigation } from "./demo-workspaces";
import { dashboardPath, getDestination, navigation } from "./navigation";
import { visibleFavorites } from "./personalization";
import { isRejectedAssistantEntry, useDemoWorkspace, useHydratedDemoWorkspace, usePersonalPreferences, useSidebarPresentation } from "./preferences";
import { WorkspaceHeader } from "./workspace-header";
import { WorkspaceBrand, WorkspaceNavigation } from "./workspace-navigation";
import { WorkspaceUnavailable } from "./workspace-page";

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [workspace, selectWorkspace] = useDemoWorkspace();
  const ready = useHydratedDemoWorkspace()?.id === workspace.id;
  const preferences = usePersonalPreferences(workspace.id);
  const [presentation, setPresentation] = useSidebarPresentation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileTitle = useRef<HTMLHeadingElement>(null);
  const desktopToggle = useRef<HTMLButtonElement>(null);
  const collapsed = presentation === "collapsed";
  const entry = getDestination(pathname);
  const unavailable = entry && !isVisibleInDemo(entry.destination, workspace);
  const rejectedAssistantEntry = ready && isRejectedAssistantEntry(pathname);
  const items = visibleNavigation(navigation, workspace);
  const favorites = ready && preferences.showFavorites ? visibleFavorites(preferences.favoriteIds, workspace) : undefined;
  const activeAncestors = unavailable ? [] : entry?.ancestors.map(({ id }) => id) ?? [];

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    function onWidthChange(event: MediaQueryListEvent) {
      if (event.matches) setMobileOpen(false);
    }
    desktop.addEventListener("change", onWidthChange);
    return () => desktop.removeEventListener("change", onWidthChange);
  }, []);

  function changeWorkspace(id: string) {
    const next = getDemoWorkspace(id);
    selectWorkspace(next.id);
    if (entry && !isVisibleInDemo(entry.destination, next)) router.replace(dashboardPath);
  }

  return (
    <TooltipProvider delayDuration={250}>
      <a href="#workspace-main" className="sr-only z-[60] rounded-control bg-surface p-3 text-body focus:not-sr-only focus:absolute focus:start-3 focus:top-3">
        Skip to content
      </a>
      <div className={cn("min-h-dvh bg-background lg:grid", collapsed ? "lg:grid-cols-[4rem_minmax(0,1fr)]" : "lg:grid-cols-[15rem_minmax(0,1fr)]")}>
        <aside className="sticky top-0 hidden h-dvh min-h-0 flex-col border-e border-border bg-surface lg:flex" aria-label="Sidebar">
          <div className="flex min-h-14 items-center border-b border-border px-2">
            <div className="w-full"><WorkspaceBrand collapsed={collapsed} /></div>
          </div>
          <WorkspaceNavigation id="desktop-navigation" items={items} favorites={favorites} pathname={pathname} activeAncestors={activeAncestors} collapsed={collapsed} />
        </aside>
        <div className="min-w-0">
          <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
            <WorkspaceHeader
              pathname={pathname}
              workspace={workspace}
              ready={ready}
              onWorkspaceChange={changeWorkspace}
              collapsed={collapsed}
              desktopToggleRef={desktopToggle}
              onToggle={() => setPresentation(collapsed ? "expanded" : "collapsed")}
              mobileToggle={
                <DialogTrigger asChild>
                  <IconButton label="Open navigation" variant="ghost" className="min-h-11 min-w-11 lg:hidden"><Menu aria-hidden="true" /></IconButton>
                </DialogTrigger>
              }
            />
            <DialogContent
              className="start-0 top-0 flex h-dvh max-h-dvh w-[min(19rem,100%)] max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-none border-y-0 border-s-0 p-0 rtl:translate-x-0 lg:hidden"
              onOpenAutoFocus={(event) => {
                event.preventDefault();
                mobileTitle.current?.focus();
              }}
              onCloseAutoFocus={(event) => {
                const toggle = desktopToggle.current;
                if (toggle?.getClientRects().length) {
                  event.preventDefault();
                  toggle.focus();
                }
              }}
            >
              <div className="flex min-h-14 shrink-0 items-center border-b border-border px-4">
                <DialogTitle ref={mobileTitle} tabIndex={-1} className="text-body">Workspace navigation</DialogTitle>
                <DialogDescription className="sr-only">Choose a destination in {workspace.name}.</DialogDescription>
              </div>
              <WorkspaceNavigation items={items} favorites={favorites} pathname={pathname} activeAncestors={activeAncestors} onNavigate={() => setMobileOpen(false)} />
            </DialogContent>
          </Dialog>
          <main id="workspace-main" tabIndex={-1} className={cn("mx-auto w-full px-4 py-6 lg:py-8", pathname === dashboardPath ? "max-w-[104rem]" : "max-w-[78rem] sm:px-6")}>
            {rejectedAssistantEntry
              ? <WorkspaceUnavailable title="Page unavailable" description="This navigation request is unavailable in its demo workspace." />
              : unavailable
              ? <WorkspaceUnavailable title={entry.destination.label} description={`This page is unavailable in ${workspace.name}. Switch demo workspaces or return to Dashboard.`} />
              : children}
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}
