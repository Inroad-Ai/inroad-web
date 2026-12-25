import { STATES } from "./data";
import type { Run } from "./setup-run";
import { saidFacts } from "./setup-said";
import type { PipelineKey } from "./types";

/** The facts that the two answers fill in. */
const FACTS: Record<PipelineKey, [number, number]> = {
  find: [0, 1],
  job: [0, 2],
  meet: [1, 2],
  map: [1, 0],
};
/** The groups on the results page that each ready answer about buyers stands for. */
const BUYERS: Record<string, number[]> = {
  "Support teams": [1, 2],
  "AI consultants": [0, 2],
  "Banks and insurers": [0, 1],
};

/** The two questions, already filled in with the words the person typed. */
export function questionsFor(pipeline: PipelineKey, run: Run) {
  const { noSite } = STATES[pipeline];
  const said = saidFacts(pipeline, run.text);
  const [one, two] = FACTS[pipeline];
  const industry = pipeline === "map" ? said[0] : undefined;
  const known = industry?.toLowerCase() === "health tech";
  const fits =
    pipeline === "map"
      ? known
      : pipeline !== "find" ||
        /\b(ai|agents?|software|support|apps?|tools?|platform)\b/i.test(run.text);
  return {
    title:
      pipeline !== "map"
        ? noSite.title
        : industry
          ? `${industry} is wide. Where should we start?`
          : "Tell us a little more",
    first: noSite.first,
    second: noSite.second,
    hint: fits
      ? noSite.secondHint
      : pipeline === "map"
        ? "The part you know best"
        : "In a few words",
    choices: fits ? noSite.choices : pipeline === "map" ? ["All of it"] : [],
    firstValue: run.facts[one] ?? said[one] ?? "",
    secondValue: run.facts[two] ?? (pipeline === "map" ? "" : (said[two] ?? "")),
  };
}

/** What the two answers change in the request. */
export function answersOf(
  pipeline: PipelineKey,
  run: Run,
  first: string,
  second: string,
): Partial<Run> {
  const [one, two] = FACTS[pipeline];
  const { choices } = STATES[pipeline].noSite;
  const industry = pipeline === "map" ? saidFacts("map", run.text)[0] : undefined;
  const all = second === "All of it";
  const answer = industry ? (all ? industry : `${industry}, ${second.toLowerCase()}`) : second;
  return {
    told: true,
    facts: { ...run.facts, [one]: first, [two]: answer },
    why: pipeline === "meet" ? Math.max(0, choices.indexOf(second)) : run.why,
    off: pipeline === "find" ? (BUYERS[second] ?? []) : run.off,
  };
}
