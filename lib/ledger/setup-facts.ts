import { INFO, STATES } from "./data";
import { findLink } from "./setup-guess";
import { WHERE_FACT } from "./setup-rows";
import type { Run } from "./setup-run";
import { saidFacts } from "./setup-said";
import { EXAMPLE_FILE, SPOKEN } from "./setup-seeds";
import type { Draft, PipelineKey } from "./types";

type Request = Pick<Run, "text" | "file">;

const plain = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** True when the request is our own example, so the example results really answer it. */
export function isExample(pipeline: PipelineKey, { text, file }: Request): boolean {
  if (file && file !== EXAMPLE_FILE) return false;
  if (!text.trim()) return true;
  if (pipeline === "find") return /fernlight/i.test(text);
  return [INFO[pipeline].example, SPOKEN[pipeline]].some((known) => plain(known) === plain(text));
}

/** True when there was a website or a file to read, and we could open it. */
export const couldRead = (pipeline: PipelineKey, run: Run) =>
  !run.told &&
  (pipeline === "find" ? findLink(run.text) !== "" : pipeline !== "job" || run.file !== "");

export interface Fact {
  value: string;
  source: string;
}

const GUESS = "Our guess. Change it if it is wrong";
export const NOT_YOURS = "Example. Change it to yours";
const TOLD = "You told us";

/** One fact with where it came from. Only what the person typed is called told. */
export function factAt(pipeline: PipelineKey, run: Run, index: number): Fact {
  const { value = "", source = "" } = INFO[pipeline].facts[index] ?? {};
  const { fix } = STATES[pipeline];
  const mine = run.facts[index];
  if (mine !== undefined) {
    const told = run.told || (fix.index === index && fix.value === mine);
    if (told) return { value: mine, source: TOLD };
    return {
      value: mine,
      source: mine === value ? "You told us this is right" : "You changed this",
    };
  }
  const said = saidFacts(pipeline, run.text)[index];
  const where = index === WHERE_FACT[pipeline];
  if (!isExample(pipeline, run)) {
    if (said) return { value: said, source: TOLD };
    return where
      ? {
          value: "Anywhere",
          source: "We read no place in your words, so we look everywhere",
        }
      : { value, source: NOT_YOURS };
  }
  if (where && said) return { value: said, source: TOLD };
  if (source === TOLD && !run.text.trim()) return { value, source: "From your file" };
  const read = /page( \d)?$/i.test(source);
  if (!read || couldRead(pipeline, run)) return { value, source };
  return said ? { value: said, source: TOLD } : { value, source: GUESS };
}

/** The facts that are about the person. An example of these would claim to know them. */
const ABOUT_YOU: Record<PipelineKey, number[]> = {
  find: [0, 1, 2, 3],
  job: [2, 3, 4],
  meet: [1, 2],
  map: [2],
};

/** One fact as the page shows it: what we do not know about the person is not filled in. */
export function shownFact(pipeline: PipelineKey, run: Run, index: number): Fact {
  const fact = factAt(pipeline, run, index);
  return fact.source === NOT_YOURS && ABOUT_YOU[pipeline].includes(index)
    ? { value: "", source: "Tell us, so your messages fit you" }
    : fact;
}

/** The place that decides which results show. A place we have no examples for hides nothing. */
export const whereAsked = (pipeline: PipelineKey, run: Run): string => {
  const index = WHERE_FACT[pipeline];
  if (run.facts[index] !== undefined || isExample(pipeline, run))
    return factAt(pipeline, run, index).value;
  return "Anywhere";
};

const longWords = (text: string): string[] => text.toLowerCase().match(/[a-z]{5,}/g) ?? [];

/** Marks what the draft says about the person as an example, unless they really said it. */
export function honestDraft(pipeline: PipelineKey, run: Run, draft: Draft): Draft {
  const example = isExample(pipeline, run);
  const words = longWords([run.text, ...Object.values(run.facts)].join(" "));
  const typed = (quote: string) => {
    const quoted = longWords(quote);
    return quoted.filter((word) => words.includes(word)).length * 2 >= quoted.length;
  };
  return {
    ...draft,
    groups: draft.groups.map((group, place) =>
      place === 0
        ? group
        : {
            ...group,
            proofs: group.proofs.map((proof) => {
              const holds =
                proof.source === TOLD ? typed(proof.quote) : example && couldRead(pipeline, run);
              return holds ? proof : { ...proof, source: "Example, not from you" };
            }),
          },
    ),
  };
}
