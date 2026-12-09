import { getWorkspaceCommands } from "../workspace/command-search";
import { demoUser, demoWorkspaces, isVisibleInDemo, type DemoWorkspace } from "../workspace/demo-workspaces";
import { getDestination, getDestinationById, type Destination } from "../workspace/navigation";

export function assistantScope(workspace: DemoWorkspace, userId = workspace.assistant?.userId ?? demoUser.id) {
  const configuration = workspace.assistant;
  if (!configuration?.entitled || !configuration.enabled || !configuration.userAllowed) return undefined;
  return JSON.stringify([workspace.dataWorkspaceId ?? workspace.id, userId]);
}

type Navigation = { scope: string; destinationId: string };
export type PreviewReply = { text: string; navigation?: Navigation };
export type PreviewProvider = (input: string, context: { workspace: DemoWorkspace; userId?: string }) => PreviewReply;

const unavailable: PreviewReply = {
  text: "This preview can help you find an available workspace page. It cannot look up records or carry out work. If you mean a page, describe where you’d like to go.",
};

function comparable(text: string) {
  return text.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

const navigationRequest = /^(?:please )?(?:(?:can|could|would) you )?(?:open|navigate to|go to|take me to|where (?:is|are)|how (?:do|can) i (?:get|go) to) /;
const pageSuffix = / (?:page|screen|section|view)$/;
const entryPrefix = "#assistant-workspace=";

export const localPreview: PreviewProvider = (input, { workspace, userId }) => {
  const scope = assistantScope(workspace, userId);
  if (!scope) return unavailable;
  const phrase = comparable(input);
  const prefix = phrase.match(navigationRequest)?.[0]
    ?? (pageSuffix.test(phrase) ? phrase.match(/^(?:please )?show me /)?.[0] : undefined);
  if (!prefix) return unavailable;

  const target = phrase.slice(prefix.length).replace(/ please$/, "");
  const commands = getWorkspaceCommands(workspace);
  const findPages = (text: string, partial = false) => {
    const name = text.replace(/^the /, "").replace(pageSuffix, "").trim();
    return commands.flatMap((command) =>
      command.kind === "page" && [command.label, ...command.synonyms].some((term) => {
        const label = comparable(term);
        return label === name || (partial && (label.startsWith(name + " ") || label.endsWith(" " + name)));
      }) ? [command.destination] : []);
  };
  const matches = findPages(target);
  if (matches.length === 1) return { text: "I found a workspace page.", navigation: { scope, destinationId: matches[0].id } };
  const parts = target.split(/ (?:and|or) /);
  if (findPages(target, true).length > 1 || (parts.length > 1 && parts.every((name) => findPages(name, true).length > 0))) {
    return { text: "Which workspace page would you like me to open? Please name one page." };
  }
  return unavailable;
};

export function resolvePreviewNavigation(action: Navigation, workspace: DemoWorkspace, userId?: string) {
  if (assistantScope(workspace, userId) !== action.scope) return undefined;
  const destination = getDestinationById(action.destinationId);
  return destination && isVisibleInDemo(destination, workspace) ? destination : undefined;
}

export function assistantTabHref(destination: Destination, workspace: DemoWorkspace) {
  return destination.href + entryPrefix + encodeURIComponent(workspace.id);
}

export function readAssistantTabEntry(pathname: string, hash: string) {
  if (!hash.startsWith(entryPrefix)) return undefined;
  const workspace = demoWorkspaces.find(({ id }) => encodeURIComponent(id) === hash.slice(entryPrefix.length));
  const destination = getDestination(pathname)?.destination;
  return { pathname, workspace: workspace && assistantScope(workspace) && destination && isVisibleInDemo(destination, workspace)
    ? workspace : undefined };
}

export function completePreviewNavigation(reply: PreviewReply, workspace: DemoWorkspace, openTab: (href: string) => boolean): PreviewReply {
  if (!reply.navigation) return reply;
  const destination = resolvePreviewNavigation(reply.navigation, workspace);
  if (!destination) return unavailable;
  return openTab(assistantTabHref(destination, workspace))
    ? { text: `Opening ${destination.label} in a new tab.` }
    : { text: "The browser didn’t open a new tab. You can use the link below.", navigation: reply.navigation };
}
