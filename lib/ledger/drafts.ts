import { DATA } from "./data";
import { FIND_DRAFTS } from "./draft-find";
import { JOB_DRAFTS } from "./draft-job";
import { MAP_DRAFTS } from "./draft-map";
import { MEET_DRAFTS } from "./draft-meet";
import { itemNamed, plainDraft } from "./draft-plain";
import type { DraftBook } from "./draft-parts";
import type { BoardCard, Draft, PipelineKey } from "./types";

const BOOKS: Record<PipelineKey, DraftBook> = {
  find: FIND_DRAFTS,
  job: JOB_DRAFTS,
  meet: MEET_DRAFTS,
  map: MAP_DRAFTS,
};

/** The message written for a card in the first board column. */
export function draftFor(pipeline: PipelineKey, card: Pick<BoardCard, "name" | "sub">): Draft {
  const shipped = DATA[pipeline].draft;
  if (shipped.role.includes(card.name) || shipped.to === card.name) return shipped;
  const written = BOOKS[pipeline][card.name];
  if (written) return written;
  const item = itemNamed(pipeline, card.name) ?? {
    id: card.name,
    index: 0,
    name: card.name,
    sub: card.sub,
    why: card.sub,
    fit: "",
  };
  return plainDraft(pipeline, item);
}
