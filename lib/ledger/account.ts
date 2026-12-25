import { DATA, EXTRAS, INFO } from "./data";
import { firstExtras } from "./first-extras";
import { rowFacts } from "./setup-letters";
import type { Extras, Item, PipelineData, PipelineKey } from "./types";
import type { Work } from "./work";

type Account = Pick<Work, "setupRows">;

/** True once the person opened their own pipeline from setup. Otherwise this is the busy example. */
export const isNewAccount = (work: Account): boolean => work.setupRows !== null;

/** What setup says it read, so Home starts at the same number. */
const READ: Record<PipelineKey, number> = { find: 8, job: 7, meet: 23, map: 41 };

const FROM_ROW: Record<PipelineKey, (cells: string[]) => Partial<Item>> = {
  find: ([, , fit = "", person = "", emailState = ""]) => ({
    fit,
    person: person || "Not found",
    emailState: emailState || "None",
    stage: "New",
    newest: "Today",
  }),
  job: ([, , , , person = ""]) => ({ person, stage: "New" }),
  meet: () => ({ stage: "New", newest: "Today" }),
  map: ([, , , changedOn = ""]) => ({ changedOn, watching: false }),
};

/** The results of setup as list items, in the order setup showed them. */
export function setupItems(pipeline: PipelineKey, rows: number[]): Item[] {
  return rows.flatMap((row) => {
    const { about, why } = rowFacts(pipeline, row);
    const known = DATA[pipeline].items.find((item) => item.name === about);
    const cells = INFO[pipeline].rows[row] ?? [];
    return known ? [{ ...known, why, ...FROM_ROW[pipeline](cells) }] : [];
  });
}

/** Rules that say something about our example person, in words that are true for everybody. */
const PLAIN_RULE: Record<string, string> = {
  "Remote or in Lahore": "Remote or in your place",
  "Works with data": "Works on what you asked for",
  "Spoke this year": "Talks about their work in public",
};

function firstData(pipeline: PipelineKey, rows: number[]): PipelineData {
  const data = DATA[pipeline];
  return {
    ...data,
    greeting: "",
    river: data.river.map((step, index) => ({
      ...step,
      count: index === 0 || (pipeline === "map" && index === 1) ? READ[pipeline] : 0,
    })),
    goal: { ...data.goal, done: 0 },
    verbs: {
      ...data.verbs,
      updated: data.verbs.updated.replace(" again today at 08:10", " today"),
    },
    working: [],
    rules: {
      ...data.rules,
      sliders: data.rules.sliders.map((slider) =>
        PLAIN_RULE[slider.name] ? { ...slider, name: PLAIN_RULE[slider.name] ?? "" } : slider,
      ),
    },
    week: data.week.map((entry, index) => ({
      day: entry.day,
      text: index === 0 ? "You started today" : index === 4 ? "Your weekly report" : "",
      tone: index === 0 ? "now" : "",
    })),
    approvals: [],
    items: setupItems(pipeline, rows),
    board: data.board.map((column) => ({ ...column, cards: [], more: 0 })),
    boardNote: "Nobody said no yet.",
    prep: undefined,
    tasks: [],
    notifications: [],
    history: [],
  };
}

const kept = new Map<string, PipelineData>();

/** What the account started with: the busy example, or only what setup found. */
export function dataFor(pipeline: PipelineKey, { setupRows }: Account): PipelineData {
  if (!setupRows) return DATA[pipeline];
  const key = `${pipeline}-${setupRows.join()}`;
  const data = kept.get(key) ?? firstData(pipeline, setupRows);
  kept.set(key, data);
  return data;
}

const extras = new Map<string, Extras>();

export function extrasFor(pipeline: PipelineKey, work: Account): Extras {
  if (!work.setupRows) return EXTRAS[pipeline];
  const key = `${pipeline}-${work.setupRows.join()}`;
  const mine = extras.get(key) ?? firstExtras(pipeline, dataFor(pipeline, work).items);
  extras.set(key, mine);
  return mine;
}
