import { factAt, isExample } from "./setup-facts";
import { hasRun, runs } from "./setup-run";
import type { PipelineKey } from "./types";

/** The fact that says what the person does, for the pipelines that ask for it. */
export const ME_FACT: Partial<Record<PipelineKey, number>> = { meet: 1, map: 2 };

function toldIn(pipeline: PipelineKey, index: number): string {
  const run = runs.of(pipeline).get();
  if (!hasRun(run)) return "";
  const { value, source } = factAt(pipeline, run, index);
  const own = run.facts[index] !== undefined || !isExample(pipeline, run);
  return own && /^You /.test(source) ? value : "";
}

/** What the person does, from what they said in another pipeline. Empty when they never said it. */
export function meFromBefore(pipeline: PipelineKey): string {
  const said = Object.entries({ meet: 1, map: 2 }).filter(([key]) => key !== pipeline);
  for (const [key, index] of said) {
    const me = toldIn(key === "meet" ? "meet" : "map", index);
    if (me) return me;
  }
  const product = toldIn("find", 0);
  if (!product) return "";
  return `I sell ${/^[A-Z]{2}/.test(product) ? product : product.charAt(0).toLowerCase() + product.slice(1)}`;
}
