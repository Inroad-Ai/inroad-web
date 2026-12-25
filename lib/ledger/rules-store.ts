import { z } from "zod";

import { dataFor } from "./account";
import { DATA, EXTRAS } from "./data";
import { perPipeline } from "./per-pipeline";
import { LEVELS, fromItem, inList, marketParts, missedOnes, previewRules } from "./rules-preview";
import type { Candidate, Preview, Rules } from "./rules-preview";
import type { Item, PipelineKey } from "./types";
import { changeWork, log, workStore } from "./work";
import type { Work } from "./work";

const rulesSchema = z.object({
  values: z.array(z.number()),
  never: z.array(z.string()),
  letIn: z.array(z.string()),
  keptOut: z.array(z.string()),
});
const versionSchema = z.object({
  id: z.string(),
  when: z.string(),
  text: z.string(),
  rules: rulesSchema,
});
export type RulesVersion = z.infer<typeof versionSchema>;

const stateSchema = z.object({
  saved: rulesSchema,
  /** Changed but not in use yet. Kept, so a reload does not lose it. */
  draft: rulesSchema.nullable(),
  versions: z.array(versionSchema),
  /** Names to ask about again in June. */
  later: z.array(z.string()),
});
export type RulesState = z.infer<typeof stateSchema>;

const START: Record<PipelineKey, { when: string; text: string }> = {
  find: { when: "27 Dec", text: "Your first rules" },
  job: { when: "26 Dec", text: "Your first rules" },
  meet: { when: "28 Dec", text: "Your first rules" },
  map: { when: "24 Dec", text: "Your first rules" },
};

/** One school is on the first list, so the person must have let it in. */
const LET_IN: Partial<Record<PipelineKey, string[]>> = { find: ["Pinegrove Schools"] };

export const firstRules = (pipeline: PipelineKey): Rules => ({
  values: DATA[pipeline].rules.sliders.map((slider) => slider.value),
  never: DATA[pipeline].rules.never,
  letIn: LET_IN[pipeline] ?? [],
  keptOut: [],
});

export const rulesStores = perPipeline<RulesState>("rules", stateSchema, (pipeline) => ({
  saved: firstRules(pipeline),
  draft: null,
  versions: [{ id: "first", ...START[pipeline], rules: firstRules(pipeline) }],
  later: [],
}));

const same = (a: Rules, b: Rules) => JSON.stringify(a) === JSON.stringify(b);

export function setDraft(pipeline: PipelineKey, change: Partial<Rules>): () => void {
  return rulesStores.change(pipeline, (state) => {
    const next = { ...(state.draft ?? state.saved), ...change };
    return { ...state, draft: same(next, state.saved) ? null : next };
  });
}

export const dropDraft = (pipeline: PipelineKey) =>
  rulesStores.change(pipeline, (state) => ({ ...state, draft: null }));

/** Everything the rules look at: the list itself and the ones that just missed it. */
export function candidatesFor(pipeline: PipelineKey, items: Item[]): Candidate[] {
  const missed = missedOnes(pipeline);
  const names = new Set(missed.map((entry) => entry.name.split(", ").at(-1)));
  const own =
    pipeline === "map"
      ? marketParts()
      : items.filter((item) => !names.has(item.name)).map((item) => fromItem(pipeline, item));
  return [...own, ...missed];
}

/** One line that says what is different: "Paid is now very important". */
export function describeChange(pipeline: PipelineKey, from: Rules, to: Rules): string {
  const data = dataFor(pipeline, workStore(pipeline).get());
  const parts = data.rules.sliders.flatMap((slider, index) => {
    const value = to.values[index] ?? 1;
    return value === from.values[index]
      ? []
      : [`${slider.name}: ${(LEVELS[value - 1] ?? "").toLowerCase()}`];
  });
  to.never
    .filter((entry) => !from.never.includes(entry))
    .forEach((entry) => parts.push(`Leaves out: ${entry}`));
  from.never
    .filter((entry) => !to.never.includes(entry))
    .forEach((entry) => parts.push(`Allows: ${entry}`));
  to.letIn
    .filter((entry) => !from.letIn.includes(entry))
    .forEach((entry) => parts.push(`Lets in: ${entry}`));
  to.keptOut
    .filter((entry) => !from.keptOut.includes(entry))
    .forEach((entry) => parts.push(`Keeps out: ${entry}`));
  return parts.join(". ") || "Back to the rules before";
}

function asItem(pipeline: PipelineKey, name: string, index: number): Item {
  const why =
    EXTRAS[pipeline].closeCalls.find((call) => call.name === name)?.why ?? "You let it in";
  const [role = name, company] = name.split(", ");
  return {
    id: `let-in-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    index,
    name: company ?? name,
    sub: company ? role : "",
    role: company ? role : undefined,
    why,
    fit: { find: "Partial", job: "Fits some", meet: "Same topic", map: "" }[pipeline],
    stage: "New",
  };
}

function applyToList(work: Work, pipeline: PipelineKey, preview: Preview): Work {
  if (pipeline === "map") return work;
  const gone = new Set(preview.leaves.map((entry) => entry.name));
  const items = work.items.filter((item) => !gone.has(item.name));
  let index = Math.max(-1, ...work.items.map((item) => item.index));
  const added = preview.enters
    .filter((entry) => !items.some((item) => item.name === entry.name.split(", ").at(-1)))
    .map((entry) => asItem(pipeline, entry.name, (index += 1)));
  return {
    ...work,
    items: [...added, ...items],
    messages: work.messages.map((message) =>
      gone.has(message.about) && message.status !== "sent"
        ? { ...message, status: "skipped" as const }
        : message,
    ),
    board: work.board.map((column, place) =>
      place === 0
        ? { ...column, cards: column.cards.filter((card) => !gone.has(card.name)) }
        : column,
    ),
  };
}

/** Puts the new rules to work and changes the list with them. Returns one undo for both. */
export function applyRules(
  pipeline: PipelineKey,
  next: Rules,
  items: Item[],
  when: string,
): () => void {
  const { saved } = rulesStores.of(pipeline).get();
  const text = describeChange(pipeline, saved, next);
  const preview = previewRules(candidatesFor(pipeline, items), saved, next);
  const undoRules = rulesStores.change(pipeline, (state) => ({
    ...state,
    saved: next,
    draft: null,
    versions: [{ id: `v${state.versions.length + 1}`, when, text, rules: next }, ...state.versions],
  }));
  const undoWork = changeWork(pipeline, (work) =>
    log(applyToList(work, pipeline, preview), "You changed how we choose", text),
  );
  return () => {
    undoRules();
    undoWork();
  };
}

export const isIn = (pipeline: PipelineKey, name: string, rules: Rules) => {
  const found = missedOnes(pipeline).find((entry) => entry.name === name);
  return found ? inList(found, rules) : false;
};
