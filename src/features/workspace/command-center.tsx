"use client";

import { CornerDownLeft, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type Ref } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/fields";
import { cn } from "@/lib/utils";
import { useRecentDestinations } from "./command-history";
import { getCommandGroups, getWorkspaceCommands, isCommandAvailable, type WorkspaceCommand } from "./command-search";
import type { DemoWorkspace } from "./demo-workspaces";
import { FavoriteToggle } from "./favorite-toggle";
import { getDestination } from "./navigation";
import { getActiveDemoWorkspace, usePersonalPreferences } from "./preferences";

const subscribeToPlatform = () => () => {};
const defaultShortcut = () => "Ctrl+K";
const platformShortcut = () => /Mac|iPad|iPhone|iPod/.test(navigator.platform) ? "⌘K" : defaultShortcut();

function focusWorkspaceMain() {
  document.getElementById("workspace-main")?.focus({ preventScroll: true });
}

function Palette({ workspace, commands, recentIds, favoriteIds, currentId, onActivate, inputRef }: {
  workspace: DemoWorkspace;
  commands: readonly WorkspaceCommand[];
  recentIds: readonly string[];
  favoriteIds: readonly string[];
  currentId?: string;
  onActivate: (command: WorkspaceCommand) => void;
  inputRef: Ref<HTMLInputElement>;
}) {
  const workspaceId = workspace.id;
  const [search, setSearch] = useState({ workspaceId, query: "", selectedId: "" });
  const query = search.workspaceId === workspaceId ? search.query : "";
  const groups = getCommandGroups(commands, query, recentIds, currentId, favoriteIds);
  const results = groups.flatMap((group) => group.commands);
  const selected = (search.workspaceId === workspaceId && results.find(({ id }) => id === search.selectedId)) || results[0];
  const listId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const helpId = useId();
  const selectedOption = selected ? `${listId}-${selected.id}` : undefined;

  useEffect(() => {
    const list = listRef.current;
    const option = selectedOption && document.getElementById(selectedOption);
    if (!list || !option) return;

    const row = option.getBoundingClientRect();
    const viewport = list.getBoundingClientRect();
    if (row.top < viewport.top) list.scrollTop -= viewport.top - row.top;
    if (row.bottom > viewport.bottom) list.scrollTop += row.bottom - viewport.bottom;
  }, [query, selectedOption, workspaceId]);

  function onSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    if (event.key === "Enter" && selected) {
      event.preventDefault();
      onActivate(selected);
    } else if (results.length && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      const current = results.findIndex(({ id }) => id === selected?.id);
      const step = event.key === "ArrowDown" ? 1 : -1;
      const next = results[(current + step + results.length) % results.length];
      setSearch({ workspaceId, query, selectedId: next.id });
    }
  }

  return (
    <>
      <div className="shrink-0 border-b border-border px-3 pt-3 pb-3 sm:px-4">
        <DialogTitle>Global Command Center</DialogTitle>
        <DialogDescription className="sr-only">Find workspace pages and display preferences.</DialogDescription>
        <div className="relative mt-2">
          <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            ref={inputRef}
            role="combobox"
            type="text"
            autoComplete="off"
            enterKeyHint="go"
            spellCheck={false}
            maxLength={200}
            aria-label="Search workspace commands"
            aria-describedby={helpId}
            aria-autocomplete="list"
            aria-expanded={results.length > 0}
            aria-controls={listId}
            aria-activedescendant={selectedOption}
            placeholder="Search pages and actions"
            className="min-h-11 ps-9 text-base lg:min-h-control lg:text-body"
            value={query}
            onChange={(event) => setSearch({ workspaceId, query: event.target.value, selectedId: "" })}
            onKeyDown={onSearchKeyDown}
          />
        </div>
      </div>
      <p role="status" className="sr-only">
        {results.length ? `${results.length} ${results.length === 1 ? "result" : "results"} available.` : "No matching commands."}
      </p>
      <div ref={listRef} className="min-h-0 overflow-y-auto overscroll-contain px-2 py-2 sm:px-2.5">
        <div id={listId} role="listbox" aria-label="Workspace commands" hidden={!results.length}>
          {groups.map(({ label, commands: items }) => (
            <div key={label} role="group" aria-label={label} className="pb-1 last:pb-0">
              <p aria-hidden="true" className="px-2.5 pt-1.5 pb-1 text-meta font-semibold text-muted-foreground">{label}</p>
              {items.map((command) => {
                const Icon = command.icon;
                const active = selected?.id === command.id;
                const preview = command.kind === "page" && command.destination.availability === "preview";
                return (
                  <div
                    id={`${listId}-${command.id}`}
                    key={command.id}
                    role="option"
                    aria-selected={active}
                    className={cn("flex min-h-11 cursor-pointer items-center gap-2.5 rounded-control border border-transparent px-2.5 py-1.5 text-body hover:bg-hover lg:min-h-control lg:in-data-[density=compact]:py-0.5", active && "border-focus bg-selected text-selected-foreground hover:bg-selected")}
                    onPointerDown={(event) => { if (event.pointerType === "mouse") event.preventDefault(); }}
                    onClick={() => onActivate(command)}
                  >
                    <Icon aria-hidden="true" className="size-4 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block break-words font-medium">{command.label}</span>
                      <span className="block break-words text-meta text-muted-foreground">{command.detail}{preview && " · Preview"}</span>
                    </span>
                    {active && <CornerDownLeft aria-hidden="true" className="size-4 shrink-0" />}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        {!results.length && (
          <div className="px-3 py-6 text-center">
            <p className="text-body font-medium">No matching commands</p>
            <p className="mt-1 text-meta text-muted-foreground">Try a page name or a term such as trucks.</p>
          </div>
        )}
      </div>
      <div className="flex min-h-11 shrink-0 items-center justify-between gap-2 border-t border-border px-3 py-1 sm:px-4">
        <p id={helpId} className="flex flex-wrap gap-x-4 gap-y-1 text-meta text-muted-foreground">
          <span><kbd className="font-sans">↑ ↓</kbd> Move</span>
          <span><kbd className="font-sans">Enter</kbd> Open</span>
          <span><kbd className="font-sans">Esc</kbd> Close</span>
        </p>
        {selected?.kind === "page" && <FavoriteToggle workspace={workspace} destinationId={selected.id} />}
      </div>
    </>
  );
}

export function CommandCenter({ workspace, pathname, onPreferences }: {
  workspace: DemoWorkspace;
  pathname: string;
  onPreferences: (returnTo: HTMLElement | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const commands = useMemo(() => getWorkspaceCommands(workspace), [workspace]);
  const pageIds = useMemo(() => new Set(commands.flatMap((command) => command.kind === "page" ? [command.id] : [])), [commands]);
  const currentId = getDestination(pathname)?.destination.id;
  const { favoriteIds, showRecents } = usePersonalPreferences(workspace.id);
  const recentIds = useRecentDestinations(workspace.id, currentId, pageIds, showRecents);
  const shortcut = useSyncExternalStore(subscribeToPlatform, platformShortcut, defaultShortcut);
  const trigger = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const nextCommand = useRef<{ workspaceId: string; command: WorkspaceCommand } | null>(null);
  const nextPath = useRef<string | null>(null);

  useEffect(() => {
    function onShortcut(event: globalThis.KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.repeat || event.shiftKey || event.altKey
        || event.ctrlKey === event.metaKey || event.key.toLowerCase() !== "k") return;
      const target = event.target instanceof Element ? event.target : null;
      if (open || target?.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="combobox"]')) return;
      if (target?.closest("[data-assistant-docked]") || document.querySelector('[role="dialog"][data-state="open"]:not([data-assistant-docked]), [role="alertdialog"][data-state="open"], [role="menu"][data-state="open"]')) return;

      event.preventDefault();
      previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setOpen(true);
    }

    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, [open]);

  useEffect(() => {
    if (pathname !== nextPath.current) return;
    nextPath.current = null;
    const frame = requestAnimationFrame(focusWorkspaceMain);
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  function activate(command: WorkspaceCommand) {
    const activeWorkspace = getActiveDemoWorkspace();
    if (activeWorkspace.id !== workspace.id || !isCommandAvailable(command, activeWorkspace)) return;
    nextCommand.current = { workspaceId: workspace.id, command };
    setOpen(false);
  }

  function onCloseAutoFocus(event: Event) {
    event.preventDefault();
    const previous = previousFocus.current;
    const returnTo = previous?.isConnected && previous !== document.body && previous.getClientRects().length ? previous : trigger.current;
    const pending = nextCommand.current;
    nextCommand.current = null;

    const activeWorkspace = getActiveDemoWorkspace();
    if (!pending || activeWorkspace.id !== pending.workspaceId || !isCommandAvailable(pending.command, activeWorkspace)) {
      returnTo?.focus({ preventScroll: true });
      return;
    }
    const { command } = pending;
    if (command.kind === "preferences") {
      onPreferences(returnTo);
    } else if (pathname === command.destination.href) {
      focusWorkspaceMain();
    } else {
      returnTo?.focus({ preventScroll: true });
      nextPath.current = command.destination.href;
      router.push(command.destination.href);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(value) => {
      if (value) previousFocus.current = trigger.current;
      setOpen(value);
    }}>
      <DialogTrigger asChild>
        <Button
          ref={trigger}
          variant="outline"
          aria-label="Open Global Command Center"
          aria-keyshortcuts="Control+K Meta+K"
          className="col-start-3 row-start-2 min-h-11 justify-self-end gap-1.5 px-2.5 sm:row-start-1 lg:min-h-control"
        >
          <Search aria-hidden="true" className="text-muted-foreground" />
          <span className="md:hidden">Search</span>
          <span className="hidden md:inline">Search workspace</span>
          <kbd aria-hidden="true" className="rounded-badge border border-border bg-surface-secondary px-1 text-meta font-sans font-medium text-muted-foreground">{shortcut}</kbd>
        </Button>
      </DialogTrigger>
      <DialogContent
        className="top-3 flex max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1rem)] max-w-[39rem] translate-y-0 flex-col gap-0 overflow-hidden p-0 sm:top-[min(13vh,7rem)] sm:max-h-[min(37rem,83dvh)] sm:w-[calc(100%-2rem)]"
        onOpenAutoFocus={(event) => { event.preventDefault(); inputRef.current?.focus(); }}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <Palette workspace={workspace} commands={commands} recentIds={recentIds} favoriteIds={favoriteIds} currentId={currentId} inputRef={inputRef} onActivate={activate} />
      </DialogContent>
    </Dialog>
  );
}
