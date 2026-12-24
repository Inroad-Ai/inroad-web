import { z } from "zod";

import { DATA } from "./data";
import { sortNames } from "./list-rows";
import { perPipeline } from "./per-pipeline";

const viewSchema = z.object({
  view: z.string(),
  sort: z.string(),
  /** Columns whose first setting was turned around. */
  columns: z.array(z.string()),
  /** Filter values that are left out, by group. */
  off: z.record(z.string(), z.array(z.string())),
});
export type ListView = z.infer<typeof viewSchema>;

/** How the person set up the list. Kept, so it looks the same after a reload. */
export const listViews = perPipeline<ListView>("list", viewSchema, (pipeline) => ({
  view: DATA[pipeline].views.at(-1)?.name ?? "All",
  sort: sortNames(pipeline)[0] ?? "",
  columns: [],
  off: {},
}));
