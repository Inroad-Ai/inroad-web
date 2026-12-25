import { DATA } from "./data";
import type { PipelineKey } from "./types";

const SHAPES = 8;

/** The picture and colour of a company. The same name gets the same one on every page. */
export function markIndex(pipeline: PipelineKey, name: string): number {
  const known = DATA[pipeline].items.find((item) => item.name === name);
  return known?.index ?? [...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % SHAPES;
}
