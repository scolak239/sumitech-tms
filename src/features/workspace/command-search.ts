import { SlidersHorizontal, type LucideIcon } from "lucide-react";
import { isVisibleInDemo, type DemoWorkspace } from "./demo-workspaces";
import { destinations, settings, type Destination } from "./navigation";

type CommandMetadata = {
  id: string;
  label: string;
  icon: LucideIcon;
  detail: string;
  category: string;
  synonyms: readonly string[];
  keywords: readonly string[];
  quickAction?: boolean;
  suggestionPriority?: number;
};

export type WorkspaceCommand = CommandMetadata & (
  { kind: "page"; destination: Destination } | { kind: "preferences" }
);

type CommandGroup = { label: string; commands: WorkspaceCommand[] };

const localCommands: readonly WorkspaceCommand[] = [
  ...destinations.map(({ destination, ancestors }): WorkspaceCommand => {
    const path = ancestors.map(({ label }) => label);
    const category = destination.quickAction ? "Quick Actions"
      : path[0] ?? (destination.module === "settings" ? "Preferences"
        : destination.module === "documents" || destination.module === "reports" ? "Documents and Reports" : "Workspace");

    return {
      kind: "page", id: destination.id, destination, category,
      label: destination.label, icon: destination.icon,
      detail: path.length ? path.join(" / ") : destination.description,
      synonyms: destination.synonyms ?? [],
      keywords: [...path, ...ancestors.flatMap(({ keywords }) => keywords ?? []), ...(destination.keywords ?? [])],
      quickAction: Boolean(destination.quickAction),
      suggestionPriority: destination.suggestionPriority,
    };
  }),
  {
    kind: "preferences", id: "display-preferences", label: "Display preferences", icon: SlidersHorizontal,
    category: "Preferences", detail: "Change theme or density", quickAction: true,
    synonyms: ["Appearance", "Theme", "Density"], keywords: ["Light", "Dark", "System", "Comfortable", "Compact"],
  },
];

export function isCommandAvailable(command: WorkspaceCommand, workspace: DemoWorkspace) {
  return isVisibleInDemo(command.kind === "page" ? command.destination : settings, workspace);
}

export function getWorkspaceCommands(workspace: DemoWorkspace) {
  return localCommands.filter((command) => isCommandAvailable(command, workspace));
}

function normalize(text: string) {
  return text.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

const fuzzyWord = /^\p{L}{4,}$/u;

function wordForms(word: string) {
  if (word.length >= 5 && word.endsWith("ies")) return [word, `${word.slice(0, -3)}y`];
  if (/(?:ches|shes|sses|xes|zes)$/.test(word)) return [word, word.slice(0, -2)];
  if (word.length >= 5 && word.endsWith("s") && !/(?:ss|us|is)$/.test(word)) return [word, word.slice(0, -1)];
  return [word];
}

function fuzzyTerms(fields: readonly string[], priority: number) {
  return fields.flatMap((field) => field.split(" ").filter((word) => fuzzyWord.test(word)).map((word) => ({
    forms: wordForms(word).filter((form) => fuzzyWord.test(form)),
    priority,
  })));
}

const searchFields = new Map(localCommands.map((command) => {
  const label = normalize(command.label);
  const synonyms = command.synonyms.map(normalize);
  const keywords = command.keywords.map(normalize);
  return [command.id, {
    label, synonyms, keywords,
    fuzzyTerms: [...fuzzyTerms([label], 3), ...fuzzyTerms(synonyms, 2), ...fuzzyTerms(keywords, 1)],
  }];
}));

function phraseScore(field: string, query: string, exact: number, prefix: number, partial: number) {
  if (field === query) return exact;
  if (field.startsWith(query)) return prefix;
  return field.includes(query) ? partial : 0;
}

function rankCommand(command: WorkspaceCommand, query: string, words: readonly string[]) {
  const fields = searchFields.get(command.id);
  if (!fields) return 0;

  const label = phraseScore(fields.label, query, 1000, 850, 700);
  const synonym = Math.max(0, ...fields.synonyms.map((field) => phraseScore(field, query, 950, 800, 650)));
  const keyword = Math.max(0, ...fields.keywords.map((field) => phraseScore(field, query, 480, 420, 350)));
  const phrase = Math.max(label, synonym, keyword);
  if (words.length === 1 || phrase >= 650) return phrase;

  const tokenScores = words.map((word) => Math.max(
    phraseScore(fields.label, word, 90, 90, 60),
    ...fields.synonyms.map((field) => phraseScore(field, word, 80, 80, 50)),
    ...fields.keywords.map((field) => phraseScore(field, word, 40, 35, 25)),
  ));
  const mixed = tokenScores.every(Boolean) ? 500 + tokenScores.reduce((total, score) => total + score, 0) / words.length : 0;
  return Math.max(phrase, mixed);
}

function editDistance(input: string, term: string) {
  // Optimal string alignment counts adjacent transpositions as one edit.
  let previous = Array.from({ length: term.length + 1 }, (_, index) => index);
  let twoRowsBack: number[] = [];

  for (let row = 1; row <= input.length; row++) {
    const current = [row];
    for (let column = 1; column <= term.length; column++) {
      const replacement = previous[column - 1] + Number(input[row - 1] !== term[column - 1]);
      current[column] = Math.min(previous[column] + 1, current[column - 1] + 1, replacement);

      if (row > 1 && column > 1 && input[row - 1] === term[column - 2] && input[row - 2] === term[column - 1]) {
        current[column] = Math.min(current[column], twoRowsBack[column - 2] + 1);
      }
    }
    twoRowsBack = previous;
    previous = current;
  }
  return previous[term.length];
}

type FuzzyMatch = { edits: number; priority: number; inflected: boolean };

function compareFuzzyMatch(a: FuzzyMatch, b: FuzzyMatch) {
  return a.edits - b.edits || b.priority - a.priority || Number(a.inflected) - Number(b.inflected);
}

function bestFuzzyMatch(command: WorkspaceCommand, inputs: readonly string[]) {
  let best: FuzzyMatch | undefined;

  for (const { forms, priority } of searchFields.get(command.id)?.fuzzyTerms ?? []) {
    for (const [inputIndex, input] of inputs.entries()) {
      for (const [formIndex, form] of forms.entries()) {
        const limit = input.length >= 7 && form.length >= 7 && input[0] === form[0] ? 2 : 1;
        if (Math.abs(input.length - form.length) > limit) continue;

        const edits = editDistance(input, form);
        const candidate = { edits, priority, inflected: inputIndex > 0 || formIndex > 0 };
        if (edits <= limit && (!best || compareFuzzyMatch(candidate, best) < 0)) best = candidate;
      }
    }
  }
  return best;
}

function fuzzyMatches(commands: readonly WorkspaceCommand[], query: string) {
  if (!fuzzyWord.test(query)) return [];

  const inputs = wordForms(query).filter((form) => fuzzyWord.test(form));
  const ranked = commands.flatMap((command) => {
    const match = bestFuzzyMatch(command, inputs);
    return match ? [{ command, match }] : [];
  }).sort((a, b) => compareFuzzyMatch(a.match, b.match));

  const strongest = ranked[0]?.match;
  if (!strongest) return [];

  return ranked.filter(({ match }) => match.edits === strongest.edits && match.priority === strongest.priority)
    .map(({ command }) => command);
}

function initialGroups(commands: readonly WorkspaceCommand[], recentIds: readonly string[], currentId: string | undefined, favoriteIds: readonly string[]): CommandGroup[] {
  const used = new Set(currentId ? [currentId] : []);
  const byId = new Map(commands.map((command) => [command.id, command]));
  const groups = [
    { label: "Favorites", candidates: [...new Set(favoriteIds)].flatMap((id) => {
      const command = byId.get(id);
      return command?.kind === "page" && command.destination.favoriteEligible ? [command] : [];
    }), limit: 6 },
    { label: "Recent", candidates: recentIds.flatMap((id) => byId.get(id) ?? []), limit: 4 },
    { label: "Suggested", candidates: commands.filter((command) => command.suggestionPriority !== undefined)
      .sort((a, b) => (a.suggestionPriority ?? 0) - (b.suggestionPriority ?? 0)), limit: 3 },
    { label: "Quick Actions", candidates: commands.filter((command) => command.quickAction), limit: 2 },
  ];

  return groups.flatMap(({ label, candidates, limit }) => {
    const shown = candidates.filter(({ id }) => !used.has(id)).slice(0, limit);
    shown.forEach(({ id }) => used.add(id));
    return shown.length ? [{ label, commands: shown }] : [];
  });
}

export function getCommandGroups(commands: readonly WorkspaceCommand[], input: string, recentIds: readonly string[], currentId?: string, favoriteIds: readonly string[] = []): CommandGroup[] {
  const query = normalize(input);
  if (!query) return initialGroups(commands, recentIds, currentId, favoriteIds);

  const words = query.split(" ");
  const ranked = commands.map((command) => ({ command, score: rankCommand(command, query, words) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ command }) => command);
  const matches = ranked.length ? ranked : fuzzyMatches(commands, query);

  const groups = new Map<string, WorkspaceCommand[]>();
  for (const command of matches) {
    const group = groups.get(command.category);
    if (group) group.push(command);
    else groups.set(command.category, [command]);
  }
  return Array.from(groups, ([label, commands]) => ({ label, commands }));
}
