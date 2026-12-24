import { DATA } from "./data";
import type { BoardCard, Draft, PipelineKey } from "./types";

/** The message written for a card in the first board column. */
export function draftFor(pipeline: PipelineKey, card: Pick<BoardCard, "name" | "sub">): Draft {
  const written = DATA[pipeline].draft;
  if (written.role.includes(card.name) || written.to === card.name) return written;
  const item = DATA[pipeline].items.find((entry) => entry.name === card.name);
  const to = item?.person ?? card.name;
  return { ...written, to, role: item?.sub ?? card.sub, greeting: `Hi ${to.split(" ")[0]},` };
}
