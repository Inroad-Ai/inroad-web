import { INFO, STATES } from "./data";
import { WHERE_FACT } from "./setup-rows";
import { factValue } from "./setup-run";
import type { Run } from "./setup-run";

const IN_PAKISTAN = [9, 6, 4, 2, 1];

/** New companies in each part of the market, for the place that was asked. */
export function mapParts(run: Run): { name: string; count: number }[] {
  const { parts = [] } = INFO.map;
  const narrow = factValue("map", run, WHERE_FACT.map) === STATES.map.fix.value;
  return parts.map(({ name, count }, index) => ({
    name,
    count: narrow ? (IN_PAKISTAN[index] ?? count) : count,
  }));
}
