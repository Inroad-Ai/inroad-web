import { cityAmong, cityOfZone } from "./rules-clock";
import { placesIn } from "./setup-places";
import { WHERE_FACT } from "./setup-rows";
import type { Run } from "./setup-run";
import type { PipelineKey } from "./types";

const ABOUT_ME = /\b(?:i|i['’]m|my|we|we['’]re|our|me)\b/i;
/** "I want to meet founders in Berlin" says where they are, not where I am. */
const ABOUT_THEM =
  /\b(?:want|need|find|meet|looking|customers?|clients?|buyers?|talk|write|ask|learn)\b/i;

/** The place of the facts that are about the person: where they work, and who they are. */
const OWN_FACT: Partial<Record<PipelineKey, number>> = { job: WHERE_FACT.job, meet: 1 };

/** The computer's own time zone, such as "Europe/Berlin". */
const computerZone = () => new Intl.DateTimeFormat().resolvedOptions().timeZone;

/** The city for "Your time" of a new account: the one they said they are in, else the computer's. */
export function firstCity(
  pipeline: PipelineKey,
  run: Pick<Run, "text" | "facts">,
  zone = computerZone(),
): string {
  const parts = run.text.split(/[.?!;\n]+/);
  const mine = parts.filter((part) => ABOUT_ME.test(part) && !ABOUT_THEM.test(part));
  const own = OWN_FACT[pipeline];
  const changed = own === undefined ? "" : (run.facts[own] ?? "");
  const said = [...mine, changed, ...(pipeline === "job" ? parts : [])];
  return cityAmong(said.flatMap(placesIn)) || cityOfZone(zone);
}
