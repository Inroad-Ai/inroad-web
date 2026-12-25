import { DATA } from "./data";
import type { PipelineKey } from "./types";

/** The picture number of a company, so it looks the same here as on the later pages. */
export const markOf = (pipeline: PipelineKey, name: string): number =>
  DATA[pipeline].items.find((item) => item.name === name)?.index ??
  [...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 8;
