import { INFO, STATES } from "./data";
import { findLink } from "./setup-guess";
import { fittingRows, helpfulChanges, TRAITS, WHERE_FACT } from "./setup-rows";
import { factValue, resultRows, rowChoice, runs } from "./setup-run";
import type { Run } from "./setup-run";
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

/** The run behind a state that is opened by its address. */
export function liveSeed(pipeline: PipelineKey, state: string): LiveSeed | null {
  const found = SEED_AT[state];
  if (!found) return null;
  const [at, kind] = found;
  const { index, value } = STATES[pipeline].fix;
  const narrow = kind === "none" || kind === "few" ? { [index]: value } : {};
  const first = { find: "50 to 500 people", job: "", meet: "", map: "Money raised" };
  const run: Run = {
    ...runs.of(pipeline).getInitial(),
    text: INFO[pipeline].example,
    file: pipeline === "job" ? "Resume.pdf" : "",
    base: at,
    facts: narrow,
    first: kind === "none" ? first[pipeline] : "",
    off: kind === "none" && pipeline === "job" ? [1] : [],
    out: kind === "none" && pipeline === "job" ? [0] : [],
    kept: kind === "few" && pipeline === "meet" ? [0, 1] : [],
    halt:
      kind === "stopped" || kind === "offline" || kind === "blocked" || kind === "nosite"
        ? { why: kind, at }
        : null,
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

export type StepLook = "ok" | "now" | "slow" | "stopped" | "bad";
export interface Step {
  text: string;
  note: string;
  look: StepLook;
}

/** True when there was a website or a file to read, and we could open it. */
export const couldRead = (pipeline: PipelineKey, run: Run) =>
  !run.told &&
  (pipeline === "find" ? findLink(run.text) !== "" : pipeline !== "job" || run.file !== "");

const WITHOUT_SOURCE: Partial<Record<PipelineKey, string[]>> = {
  find: ["Reading what you wrote", "Working out who buys it", "Working out who needs it most"],
  job: ["Reading what you wrote"],
};
function stepName(pipeline: PipelineKey, run: Run, index: number): string {
  if (!couldRead(pipeline, run) && run.halt?.why !== "blocked")
    return WITHOUT_SOURCE[pipeline]?.[index] ?? "";
  return pipeline === "find" && index === 0 ? `Opening ${findLink(run.text)}` : "";
}

/** Where a fact came from, in the words shown under it. */
export function sourceOf(pipeline: PipelineKey, run: Run, index: number): string {
  const { source = "" } = INFO[pipeline].facts[index] ?? {};
  const { fix } = STATES[pipeline];
  const mine = run.facts[index];
  if (mine !== undefined) {
    if (run.told || (fix.index === index && fix.value === mine)) return "You told us";
    return "You changed this";
  }
  const read = /page( \d)?$/i.test(source);
  return read && !couldRead(pipeline, run) ? "Our guess. Change it if it is wrong" : source;
}

/** The steps to show at this moment, each with what came out of it. */
export function stepsAt(
  pipeline: PipelineKey,
  kind: LiveKind,
  at: number,
  end: number,
  run: Run,
): Step[] {
  const { logs } = INFO[pipeline];
  const shown =
    kind === "blocked"
      ? logs.slice(0, 1)
      : kind === "slow"
        ? logs.slice(0, 3)
        : logs.filter((log) => at >= log.at);
  return shown.map((log, index): Step => {
    const name = stepName(pipeline, run, index) || log.text;
    const step = (look: StepLook, note: string): Step => ({ text: name, note, look });
    const last = index === shown.length - 1;
    if (kind === "blocked") return step("bad", STATES[pipeline].blocked.log);
    if (kind === "slow" && index === 1)
      return step("slow", "Slow to open. We went on and try it again at the end");
    if (kind === "none" && last) return step("ok", "Nothing fits all of it");
    const next = logs[index + 1];
    const finished = kind !== "slow" && (at >= end || (next !== undefined && at >= next.at));
    if (finished || !last) return step("ok", log.detail);
    if (kind === "failed") return step("bad", "Failed. Nothing else is lost");
    if (kind === "offline") return step("stopped", "Waits for your connection");
    if (kind === "stopped") return step("stopped", "Stopped here");
    return step("now", "");
  });
}

const count = (pipeline: PipelineKey, many: number) =>
  `${many} ${many === 1 ? INFO[pipeline].unitOne : INFO[pipeline].unit}`;

export function changesFor(pipeline: PipelineKey, run: Run) {
  return helpfulChanges(pipeline, rowChoice(pipeline, run)).map((change) => ({
    ...change,
    text: `Adds ${count(pipeline, change.adds)}`,
  }));
}
export type HelpfulChange = ReturnType<typeof changesFor>[number];

/** The saved choices a helpful change stands for. */
export const applyChange = (pipeline: PipelineKey, run: Run, change: HelpfulChange) => ({
  facts: { ...run.facts, [WHERE_FACT[pipeline]]: change.where },
  ...(change.relax ? { first: "", words: "", off: [] } : {}),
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
  return { title: `Only ${count(pipeline, rows)} fit exactly`, text: `${why}${does}`, change };
}

export function nothingText(pipeline: PipelineKey, run: Run) {
  const { fix, nothing } = STATES[pipeline];
  return run.facts[fix.index] === fix.value
    ? { title: nothing.title, text: nothing.text }
    : {
        title: "Nothing fits all of this yet",
        text: "Your choices leave out every result. Change one of them, or keep a close one.",
      };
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
      ? `In ${traits.city}, but ${traits.first.toLowerCase()}${pipeline === "find" && !traits.first.endsWith("people") ? " people" : ""}`
      : `In ${traits.city}, not ${where}`;
    return [{ row, name: about, why, near }];
  });
  return rows.sort((one, two) => Number(two.near) - Number(one.near)).slice(0, 3);
}

export function doneTitle(pipeline: PipelineKey, run: Run): string {
  const rows = resultRows(pipeline, run).length;
  if (rows === INFO[pipeline].rows.length) return INFO[pipeline].doneTitle;
  return `${count(pipeline, rows)} ${rows === 1 ? "fits" : "fit"}${rows <= FEW ? " exactly" : ""}`;
}
