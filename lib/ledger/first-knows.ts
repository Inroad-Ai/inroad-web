import { INFO } from "./data";
import type { Fact, FactGroup, Knows } from "./knows-store";
import { factAt, NOT_YOURS } from "./setup-facts";
import type { Run } from "./setup-run";
import type { PipelineKey } from "./types";

function groupOf(source: string): FactGroup {
  if (/^You (told us|changed this)/.test(source)) return "told";
  return /page( \d+)?$|file$/i.test(source) ? "read" : "guess";
}

/** What we know on the first day: the facts of setup, each with where it came from. */
export function firstKnows(pipeline: PipelineKey, run: Run): Knows {
  const knows: Knows = { told: [], read: [], guess: [] };
  INFO[pipeline].facts.forEach(({ label }, index) => {
    const { value, source } = factAt(pipeline, run, index);
    if (!value || source === NOT_YOURS) return;
    const group = groupOf(source);
    const fact: Fact = {
      id: `${group}-${index}`,
      text: `${label}: ${value}`,
      from: group === "told" ? "Today" : source,
      wrong: false,
    };
    knows[group].push(fact);
  });
  return knows;
}
