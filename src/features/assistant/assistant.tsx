"use client";

import { ArrowRight, History, Maximize2, Minimize2, Plus, Send, Sparkles } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type Dispatch, type KeyboardEvent, type SetStateAction } from "react";
import { Button, IconButton, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/fields";
import { Badge } from "@/components/ui/surface";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { DemoWorkspace } from "../workspace/demo-workspaces";
import { getActiveDemoWorkspace } from "../workspace/preferences";
import { openAssistantTab, shouldSubmitOnEnter } from "./browser";
import { assistantScope, assistantTabHref, completePreviewNavigation, localPreview, resolvePreviewNavigation } from "./preview";
import { changeConversation, conversationsFor, maxMessageLength, readMessage, type AssistantSession } from "./session";

const wide = "(min-width: 64rem)";
const onDesktop = () => window.matchMedia(wide).matches;
const onServer = () => false;
function subscribeViewport(change: () => void) {
  const viewport = window.matchMedia(wide);
  viewport.addEventListener("change", change);
  return () => viewport.removeEventListener("change", change);
}

function AssistantPanel({ workspace, scope, session, setSession }: {
  workspace: DemoWorkspace;
  scope: string;
  session: AssistantSession;
  setSession: Dispatch<SetStateAction<AssistantSession>>;
}) {
  const desktop = useSyncExternalStore(subscribeViewport, onDesktop, onServer);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [draft, setDraft] = useState("");
  const { chats, currentId } = conversationsFor(session, scope);
  const chat = chats.find((item) => item.id === currentId) ?? chats[0];
  const composer = useRef<HTMLTextAreaElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const focusTimer = useRef<number | null>(null);
  const draftValue = useRef("");
  const composing = useRef(false);
  const followLatest = useRef(true);

  function focusComposer() {
    if (focusTimer.current !== null) cancelAnimationFrame(focusTimer.current);
    focusTimer.current = requestAnimationFrame(() => {
      composer.current?.focus({ preventScroll: true });
      focusTimer.current = null;
    });
  }

  useEffect(() => {
    const region = scroll.current;
    if (open && region && followLatest.current) region.scrollTop = region.scrollHeight;
  }, [open, chat]);

  useEffect(() => () => {
    if (focusTimer.current !== null) cancelAnimationFrame(focusTimer.current);
  }, []);

  function changeDraft(value: string) {
    draftValue.current = value;
    setDraft(value);
  }

  function updateChat(action: Exclude<Parameters<typeof changeConversation>[2], { kind: "send" }>) {
    const active = getActiveDemoWorkspace();
    if (active.id !== workspace.id || assistantScope(active) !== scope) return;
    followLatest.current = true;
    setSession((previous) => changeConversation(previous, active, action));
    changeDraft("");
    focusComposer();
  }

  function send() {
    const active = getActiveDemoWorkspace();
    const input = readMessage(draftValue.current);
    if (!input || composing.current || active.id !== workspace.id || assistantScope(active) !== scope) return;
    changeDraft("");
    const reply = completePreviewNavigation(localPreview(input, { workspace: active }), getActiveDemoWorkspace(), openAssistantTab);
    setSession((previous) => changeConversation(previous, active, { kind: "send", input, provider: () => reply }));
    focusComposer();
  }

  function onComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (composing.current || !shouldSubmitOnEnter(event.nativeEvent)) return;
    event.preventDefault();
    if (!event.repeat) send();
  }

  return (
    <Dialog modal={!desktop} open={open} onOpenChange={(value) => {
      if (!value || assistantScope(getActiveDemoWorkspace()) === scope) {
        composing.current = false;
        if (value) followLatest.current = true;
        setOpen(value);
      }
    }}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <IconButton label="SumiTech AI Assistant" variant="outline" aria-haspopup="dialog" className="min-h-11 min-w-11 text-selected-foreground lg:min-h-control lg:min-w-control">
              <Sparkles aria-hidden="true" />
            </IconButton>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent>SumiTech AI Assistant</TooltipContent>
      </Tooltip>
      <DialogContent overlay={!desktop} closeLabel="Close assistant" aria-modal={desktop ? undefined : true}
        data-assistant-docked={desktop ? "" : undefined}
        className={cn("start-auto end-0 top-0 flex h-dvh max-h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-none border-y-0 border-e-0 p-0 rtl:translate-x-0 lg:top-14 lg:bottom-0 lg:h-auto",
          expanded ? "lg:w-[min(56rem,calc(100%-5rem))]" : "lg:w-[28rem]")}
        onOpenAutoFocus={(event) => { event.preventDefault(); composer.current?.focus(); }}
        onInteractOutside={(event) => { if (desktop) event.preventDefault(); }}>
        <header className="shrink-0 border-b border-border p-3 pe-12 sm:px-4 sm:pe-12">
          <div className="flex flex-wrap items-center gap-2">
            <Sparkles aria-hidden="true" className="size-4 shrink-0 text-selected-foreground" />
            <DialogTitle className="p-0 text-body">SumiTech AI Assistant</DialogTitle>
            <Badge tone="info">Preview</Badge>
          </div>
          <DialogDescription className="mt-1 text-meta">Local preview. No live AI model.</DialogDescription>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Button variant="outline" size="small" className="pointer-coarse:min-h-11" onClick={() => updateChat({ kind: "new" })}>
              <Plus aria-hidden="true" /> New Chat
            </Button>
            {chats.length > 1 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <IconButton label="Session chats" variant="ghost"><History aria-hidden="true" /></IconButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" aria-label="Session chats" className="w-56">
                  {chats.map(({ id, turns }) => (
                    <DropdownMenuItem key={id} onSelect={() => updateChat({ kind: "select", id })}>
                      <span className="min-w-0 flex-1 truncate">{turns[0]?.input ?? "New chat"}</span>
                      {id === currentId && <span className="text-meta text-muted-foreground">Current</span>}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            {desktop && (
              <IconButton label={expanded ? "Restore assistant panel" : "Expand assistant panel"} aria-pressed={expanded}
                variant="ghost" className="ms-auto" onClick={() => setExpanded(!expanded)}>
                {expanded ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
              </IconButton>
            )}
          </div>
        </header>

        <div ref={scroll} role="log" aria-label="Conversation messages" tabIndex={0}
          onScroll={({ currentTarget: region }) => {
            followLatest.current = region.scrollHeight - region.scrollTop - region.clientHeight <= 32;
          }}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 focus-visible:-outline-offset-2 sm:px-4">
          {!chat.turns.length ? (
            <p className="grid min-h-full place-content-center py-4 text-center text-section font-semibold">How can I help you today?</p>
          ) : (
            <ol key={chat.id} className="mx-auto max-w-2xl space-y-4">
              {chat.turns.map(({ id, input, reply }) => {
                const action = reply.navigation;
                const destination = action && resolvePreviewNavigation(action, workspace);
                return (
                  <li key={id} className="space-y-3">
                    <div className="ms-auto w-fit max-w-[90%] rounded-panel bg-selected px-3 py-2 text-selected-foreground">
                      <p className="sr-only">You</p>
                      <p className="whitespace-pre-wrap text-body [overflow-wrap:anywhere]">{input}</p>
                    </div>
                    <div className="max-w-[95%] space-y-1">
                      <p className="text-meta font-medium text-muted-foreground">SumiTech AI</p>
                      <p className="text-body">{reply.text}</p>
                      {action && destination && (
                        <a className={buttonVariants({ variant: "outline", size: "small", className: "pointer-coarse:min-h-11" })}
                          href={assistantTabHref(destination, workspace)} target="_blank" rel="noopener noreferrer"
                          onClick={(event) => {
                            const active = getActiveDemoWorkspace();
                            if (active.id !== workspace.id || !resolvePreviewNavigation(action, active)) event.preventDefault();
                          }}>
                          Open {destination.label} in a new tab <ArrowRight aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        <form onSubmit={(event) => { event.preventDefault(); send(); }}
          className="shrink-0 border-t border-border bg-surface px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4">
          <div className="mx-auto flex max-w-2xl items-end gap-2">
            <Textarea ref={composer} value={draft} aria-label="Message to SumiTech AI Assistant" placeholder="Ask anything…"
              maxLength={maxMessageLength} rows={2} enterKeyHint="send" className="min-h-11 resize-none"
              onChange={(event) => changeDraft(event.target.value)} onKeyDown={onComposerKeyDown}
              onCompositionStart={() => { composing.current = true; }}
              onCompositionEnd={() => { composing.current = false; }} />
            <IconButton label="Send message" variant="default" disabled={!readMessage(draft)} type="submit"
              className="min-h-11 min-w-11"><Send aria-hidden="true" /></IconButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function Assistant({ workspace, ready }: { workspace: DemoWorkspace; ready: boolean }) {
  const [session, setSession] = useState<AssistantSession>(() => new Map());
  const scope = ready && assistantScope(workspace);
  return scope ? <AssistantPanel key={workspace.id + scope} workspace={workspace} scope={scope} session={session} setSession={setSession} /> : null;
}
