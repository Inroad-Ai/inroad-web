import { INFO, STATES } from "./data";
import { isExample } from "./setup-facts";
import { fittingRows, helpfulChanges, TRAITS, WHERE_FACT } from "./setup-rows";
import { factValue, resultRows, rowChoice, runs } from "./setup-run";
import type { Run } from "./setup-run";
import { saidFacts } from "./setup-said";
import { EXAMPLE_FILE } from "./setup-seeds";
import type { PipelineKey } from "./types";

/** What the results page is doing, by itself or because a reviewer asked to see it. */
export type LiveKind =
  | "work"
  | "done"
  | "few"
  | "none"
  | "stopped"
  | "offline"
  | "blocked"
  | "nosite"
  | "failed"
  | "slow"
  | "late"
  | "src";

export const HALTED: LiveKind[] = ["stopped", "offline", "none", "blocked", "nosite", "failed"];
export const NOTHING_AT = 4;
const FEW = 2;

const SEED_AT: Record<string, [number, LiveKind]> = {
  now: [0.6, "work"],
  early: [3, "work"],
  half: [7, "work"],
  done: [12, "done"],
  edit: [12, "done"],
  slow: [2, "slow"],
  late: [7, "late"],
  blocked: [1, "blocked"],
  nosite: [0, "nosite"],
  none: [4, "none"],
  few: [12, "few"],
  src: [12, "src"],
  stopped: [6, "stopped"],
  failed: [7, "failed"],
  offline: [7, "offline"],
};

export interface LiveSeed {
  at: number;
  kind: LiveKind;
  run: Run;
}

/** What a person without a website or a file would type. */
const WITHOUT: Record<PipelineKey, string> = {
  find: "I built a tool that replays what an AI agent did, step by step. I want my first ten customers.",
  job: "Product design internship",
  meet: "Data engineer. I want to meet founders working on climate.",
  map: "Health tech",
};
/** Choices that leave few results, or none. */
const NARROW: Record<"few" | "none", Partial<Record<PipelineKey, Partial<Run>>>> = {
  none: {
    find: { first: "50 to 500 people" },
    job: { off: [1], out: [0] },
    map: { first: "Open jobs" },
  },
  few: { meet: { facts: { 3: "Pakistan or Africa" } } },
};

/** The run behind a state that is opened by its address. */
export function liveSeed(pipeline: PipelineKey, state: string): LiveSeed | null {
  const found = SEED_AT[state];
  if (!found) return null;
  const [at, kind] = found;
  const { index, value } = STATES[pipeline].fix;
  const narrow = kind === "none" || kind === "few";
  const alone = kind === "nosite";
  const run: Run = {
    ...runs.of(pipeline).getInitial(),
    text: alone ? WITHOUT[pipeline] : INFO[pipeline].example,
    file: pipeline === "job" && !alone && kind !== "blocked" ? EXAMPLE_FILE : "",
    base: at,
    facts: narrow ? { [index]: value } : {},
    halt:
      kind === "stopped" || kind === "offline" || kind === "blocked" || kind === "nosite"
        ? { why: kind, at }
        : null,
    ...(narrow ? NARROW[kind][pipeline] : {}),
  };
  return { at, kind, run };
}

export function liveKind(run: Run, pipeline: PipelineKey, at: number, end: number): LiveKind {
  if (run.halt) return run.halt.why;
  const count = resultRows(pipeline, run).length;
  if (count === 0 && at >= NOTHING_AT) return "none";
  if (at < end) return "work";
  return count <= FEW && !run.enough ? "few" : "done";
}

const count = (pipeline: PipelineKey, many: number) =>
  `${many} ${many === 1 ? INFO[pipeline].unitOne : INFO[pipeline].unit}`;

/** The whole market behind the map, not only the companies in the list. */
const MARKET = [
  { name: "Add the Gulf", where: "Pakistan or Gulf", relax: true, text: "Adds 19 companies" },
  { name: "Look anywhere", where: "Anywhere", relax: true, text: "41 companies in all" },
];

const JUST_A_LIST = {
  name: "Show me what you found as a list",
  where: STATES.map.fix.value,
  relax: true,
  enough: true,
  text: "No comparison, just the list",
};

export function changesFor(pipeline: PipelineKey, run: Run) {
  const { fix } = STATES.map;
  if (pipeline === "map" && run.facts[fix.index] === fix.value) {
    const nothing = resultRows("map", run).length === 0;
    return (nothing ? [...MARKET, JUST_A_LIST] : MARKET).map((change) => ({
      ...change,
      adds:
        resultRows("map", { ...run, ...applyChange("map", run, change) }).length -
        resultRows("map", run).length,
    }));
  }
  return helpfulChanges(pipeline, rowChoice(pipeline, run)).map((change) => ({
    ...change,
    text: `Adds ${count(pipeline, change.adds)}`,
  }));
}
export type HelpfulChange = ReturnType<typeof changesFor>[number];

/** The saved choices a helpful change stands for. */
export const applyChange = (
  pipeline: PipelineKey,
  run: Run,
  change: { where: string; relax: boolean; enough?: boolean },
): Partial<Run> => ({
  facts: { ...run.facts, [WHERE_FACT[pipeline]]: change.where },
  ...(change.relax ? { first: "", words: "", off: [] } : {}),
  ...(change.enough ? { enough: true } : {}),
});

const whereOf = (pipeline: PipelineKey, run: Run) =>
  factValue(pipeline, run, WHERE_FACT[pipeline]).replace(/ only$/i, "");

export function fewText(pipeline: PipelineKey, run: Run) {
  const rows = resultRows(pipeline, run).length;
  const change = changesFor(pipeline, run)[0];
  const moved = run.facts[WHERE_FACT[pipeline]] !== undefined;
  const why = moved
    ? `You asked for ${whereOf(pipeline, run)} only.`
    : "Your choices left out the rest.";
  const does = change
    ? ` ${change.name
        .replace(/^Look /, "Looking ")
        .replace(/^Add /, "Adding ")
        .replace(/^Drop /, "Dropping ")} would add ${change.adds}.`
    : "";
  const fits = rows === 1 ? "fits" : "fit";
  const title =
    pipeline === "map" && moved && isExample(pipeline, run)
      ? `Only ${count(pipeline, rows)} here ${rows === 1 ? "has" : "have"} recent news`
      : `Only ${count(pipeline, rows)} ${fits} exactly`;
  return { title, text: `${why}${does}`, change };
}

export function nothingText(pipeline: PipelineKey, run: Run) {
  const { fix, nothing } = STATES[pipeline];
  const size =
    pipeline === "find" && run.first
      ? ` You also asked for teams of ${run.first.toLowerCase()}.`
      : "";
  return run.facts[fix.index] === fix.value && isExample(pipeline, run)
    ? { title: nothing.title, text: `${nothing.text}${size}` }
    : {
        title: "Nothing fits all of this yet",
        text: "Your choices leave out every result. Change one of them, or keep a close one.",
      };
}

/** What a result in the right place still misses. */
function missing(pipeline: PipelineKey, run: Run, first: string): string {
  if (run.first && run.first !== first) {
    if (pipeline === "map") return `no source for ${run.first.toLowerCase()}`;
    return `but ${first.toLowerCase()}${pipeline === "find" && !first.endsWith("people") ? " people" : ""}`;
  }
  return run.words
    ? `but its pages do not say “${run.words}”`
    : `but ${first.toLowerCase()}, which you left out`;
}

/** The three closest results that were left out, each with the reason. */
export function closest(pipeline: PipelineKey, run: Run) {
  const fits = fittingRows(pipeline, rowChoice(pipeline, run));
  const where = whereOf(pipeline, run);
  const rows = INFO[pipeline].rows.flatMap((cells, row) => {
    const traits = TRAITS[pipeline][row];
    if (!traits || fits.includes(row) || run.out.includes(row)) return [];
    const near = fittingRows(pipeline, {
      ...rowChoice(pipeline, run),
      first: "",
      words: "",
      off: [],
    }).includes(row);
    const about = pipeline === "job" ? `${cells[0]}, ${cells[1]}` : (cells[0] ?? "");
    const why = near
      ? `In ${traits.city}, ${missing(pipeline, run, traits.first)}`
      : `In ${traits.city}, not ${where}`;
    return [{ row, name: about, why, near }];
  });
  return rows.sort((one, two) => Number(two.near) - Number(one.near)).slice(0, 3);
}

const PLAIN: Record<PipelineKey, string> = {
  find: "Finding customers",
  job: "Finding jobs",
  meet: "Finding people to meet",
  map: "Mapping the market",
};

/** The title while we work. Example names only show to the example person. */
export function workTitle(pipeline: PipelineKey, run: Run, person: string): string {
  const { title, person: known, firstName } = INFO[pipeline];
  if (isExample(pipeline, run))
    return person === known ? title : title.replace(` for ${firstName}`, "");
  const industry = pipeline === "map" && (run.facts[0] ?? saidFacts("map", run.text)[0]);
  return industry ? `Mapping ${industry.toLowerCase()}` : PLAIN[pipeline];
}

export function doneTitle(pipeline: PipelineKey, run: Run): string {
  const rows = resultRows(pipeline, run).length;
  if (!isExample(pipeline, run)) return `${count(pipeline, rows)}, as an example`;
  if (rows === INFO[pipeline].rows.length) return INFO[pipeline].doneTitle;
  if (pipeline === "map" && run.facts[STATES.map.fix.index] === STATES.map.fix.value)
    return "Remote monitoring leads in Pakistan too";
  return `${count(pipeline, rows)} ${rows === 1 ? "fits" : "fit"}${rows <= FEW ? " exactly" : ""}`;
}
