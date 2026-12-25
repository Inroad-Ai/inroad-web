import { INFO, STATES } from "./data";
import { couldRead, isExample } from "./setup-facts";
import { findLink } from "./setup-guess";
import { draftOf, rowFacts } from "./setup-letters";
import { mapParts } from "./setup-map";
import { WHERE_FACT } from "./setup-rows";
import { resultRows } from "./setup-run";
import type { Run } from "./setup-run";
import { saidFacts } from "./setup-said";
import type { LiveKind } from "./setup-view";
import type { PipelineKey } from "./types";

export type StepLook = "ok" | "now" | "slow" | "stopped" | "bad";
export interface Step {
  text: string;
  note: string;
  look: StepLook;
}

const WITHOUT_SOURCE: Partial<Record<PipelineKey, string[]>> = {
  find: ["Reading what you wrote", "Working out who buys it", "Working out who needs it most"],
  job: ["Reading what you wrote"],
};

const lower = (text: string) =>
  /^[A-Z]{2}/.test(text) ? text : `${text.charAt(0).toLowerCase()}${text.slice(1)}`;

/** The name of a step, the same in the list of steps and under the title. */
export function stepName(pipeline: PipelineKey, run: Run, index: number): string {
  const text = INFO[pipeline].logs[index]?.text ?? "";
  if (pipeline === "find" && index === 4 && !isExample(pipeline, run))
    return "Finding who to write to at each one";
  if (!couldRead(pipeline, run) && run.halt?.why !== "blocked")
    return WITHOUT_SOURCE[pipeline]?.[index] ?? text;
  const link = findLink(run.text);
  if (pipeline === "find" && index === 0 && link) return `Opening ${link}`;
  if (isExample(pipeline, run)) return text;
  if (pipeline === "map" && index === 0) {
    const industry = run.facts[0] ?? saidFacts("map", run.text)[0];
    return `Splitting ${industry ? lower(industry) : "the market"} into parts`;
  }
  return text;
}

/** The fact that the note of a step speaks about. */
const ABOUT: Record<PipelineKey, Record<number, number>> = {
  find: { 0: 0, 1: 1, 2: 2 },
  job: { 1: 2 },
  meet: { 0: 0 },
  map: {},
};
/** Steps from here on count what is in the list. Earlier ones say what we read about the person. */
const COUNTS_FROM: Record<PipelineKey, number> = { find: 3, job: 2, meet: 3, map: 1 };

function counted(pipeline: PipelineKey, run: Run, index: number): string {
  const rows = resultRows(pipeline, run);
  const cells = rows.map((row) => INFO[pipeline].rows[row] ?? []);
  const facts = rows.map((row) => rowFacts(pipeline, row));
  const people = facts.filter(({ person }) => person).length;
  const last = index === INFO[pipeline].logs.length - 1;
  if (last) {
    const draft = rows[0] === undefined ? null : draftOf(pipeline, run, rows[0]);
    const proofs = draft?.groups.flatMap((group) => group.proofs).length ?? 0;
    return `Uses ${proofs} ${proofs === 1 ? "fact, with its" : "facts, each with its"} source`;
  }
  if (pipeline === "map")
    return index === 1
      ? `${mapParts(run).reduce((sum, part) => sum + part.count, 0)} found, each with a source`
      : index === 3
        ? `${rows.length} that show where it is going`
        : "";
  if (pipeline === "meet")
    return `${cells.filter((row) => row[3] === "Says so").length} say they are happy to hear from people`;
  if (pipeline === "job") {
    if (index === 2) return `${rows.length} fit what you asked for`;
    if (index === 3)
      return `You meet every need on ${cells.filter((row) => row[3] === "Nothing").length} of them`;
    return `${people} ${people === 1 ? "name" : "names"} found`;
  }
  if (index === 3) return `${rows.length} found, each with a date and a source`;
  if (index === 4) {
    const without = rows.length - people;
    const rest = without
      ? `, ${without} ${without === 1 ? "company has" : "companies have"} no name listed`
      : "";
    return `${people} ${people === 1 ? "person" : "people"} found${rest}`;
  }
  const hidden = facts.filter(({ person, state }) => person && state === "Not public").length;
  return `${people - hidden} found${hidden ? `, ${hidden} not public` : ""}`;
}

/** What came out of a step, from the facts and the results as they are now. */
export function stepNote(pipeline: PipelineKey, run: Run, index: number): string {
  const fact = ABOUT[pipeline][index];
  const changed = fact === undefined ? undefined : run.facts[fact];
  if (changed !== undefined) return `You said: ${changed}`;
  const example = isExample(pipeline, run);
  if (pipeline === "map" && index === 0 && example && run.facts[WHERE_FACT.map] !== undefined)
    return `${mapParts(run).length} parts`;
  if (index < COUNTS_FROM[pipeline])
    return example ? (INFO[pipeline].logs[index]?.detail ?? "") : "";
  const whole = resultRows(pipeline, run).length === INFO[pipeline].rows.length;
  return whole && example
    ? (INFO[pipeline].logs[index]?.detail ?? "")
    : counted(pipeline, run, index);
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
  return shown.map((_, index): Step => {
    const text = stepName(pipeline, run, index);
    const step = (look: StepLook, note: string): Step => ({ text, note, look });
    const last = index === shown.length - 1;
    if (kind === "blocked") return step("bad", STATES[pipeline].blocked.log);
    if (kind === "slow" && index === 1)
      return step("slow", "Slow to open. We went on and try it again at the end");
    if (kind === "none" && last) return step("ok", "Nothing fits all of it");
    const next = logs[index + 1];
    const finished = kind !== "slow" && (at >= end || (next !== undefined && at >= next.at));
    if (finished || !last) return step("ok", stepNote(pipeline, run, index));
    if (kind === "failed") return step("bad", "Failed. Nothing else is lost");
    if (kind === "offline") return step("stopped", "Waits for your connection");
    if (kind === "stopped") return step("stopped", "Stopped here");
    return step("now", "");
  });
}
