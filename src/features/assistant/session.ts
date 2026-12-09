import { assistantScope, type PreviewProvider, type PreviewReply } from "./preview";
import type { DemoWorkspace } from "../workspace/demo-workspaces";

export const maxMessageLength = 2000;
const maxChats = 5;
const maxTurns = 12;
const maxScopes = 8;

export type Turn = { id: number; input: string; reply: PreviewReply };
type Chat = { id: number; turns: readonly Turn[] };
type Conversations = { currentId: number; chats: readonly Chat[] };
export type AssistantSession = ReadonlyMap<string, Conversations>;

const initialChat: Chat = { id: 1, turns: [] };
const initialConversations: Conversations = { currentId: 1, chats: [initialChat] };

export function conversationsFor(session: AssistantSession, scope: string) {
  return session.get(scope) ?? initialConversations;
}

export function readMessage(value: unknown) {
  if (typeof value !== "string" || value.length > maxMessageLength) return undefined;
  return value.trim() || undefined;
}

type Action = { kind: "new" } | { kind: "select"; id: number } | { kind: "send"; input: unknown; provider: PreviewProvider };

export function changeConversation(session: AssistantSession, workspace: DemoWorkspace, action: Action, userId?: string): AssistantSession {
  const scope = assistantScope(workspace, userId);
  if (!scope) return session;
  const current = conversationsFor(session, scope);
  let next: Conversations;

  if (action.kind === "new") {
    const id = current.chats[0].id + 1;
    next = { currentId: id, chats: [{ id, turns: [] }, ...current.chats].slice(0, maxChats) };
  } else if (action.kind === "select") {
    if (!current.chats.some(({ id }) => id === action.id)) return session;
    next = { ...current, currentId: action.id };
  } else {
    const input = readMessage(action.input);
    if (!input) return session;
    const reply = action.provider(input, { workspace, userId });
    next = { ...current, chats: current.chats.map((chat) => chat.id === current.currentId
      ? { ...chat, turns: [...chat.turns, { id: (chat.turns.at(-1)?.id ?? 0) + 1, input, reply }].slice(-maxTurns) } : chat) };
  }

  const scoped = new Map(session);
  scoped.delete(scope);
  scoped.set(scope, next);
  const oldest = scoped.keys().next().value;
  if (scoped.size > maxScopes && oldest !== undefined) scoped.delete(oldest);
  return scoped;
}
