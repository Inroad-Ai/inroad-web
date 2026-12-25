import { DATA } from "./data";
import { companyOf } from "./draft-plain";
import type { PipelineKey } from "./types";

const SHAPES = 8;

/** The picture and colour of a company, also for the people who answer there. */
export function markIndex(pipeline: PipelineKey, name: string): number {
  const company = (pipeline === "map" && companyOf(name)) || name;
  const known = DATA[pipeline].items.find((item) => item.name === company);
  return (
    known?.index ?? [...company].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % SHAPES
  );
}
