import { itemNamed, plainDraft } from "./draft-plain";
import { draftFor } from "./drafts";
import { isExample } from "./setup-facts";
import { withOwnFacts } from "./setup-own-facts";
import { runs } from "./setup-run";
import type { BoardCard, Draft, PipelineKey } from "./types";
import { workStore } from "./work";

/** A message in an account of one's own never says what only our example person did. */
export function ownWords(pipeline: PipelineKey, draft: Draft): Draft {
  if (workStore(pipeline).get().setupRows === null) return draft;
  return withOwnFacts(pipeline, runs.of(pipeline).get(), draft);
}

/** The first message to somebody on the list, for the person whose account this is. */
export function firstMessage(pipeline: PipelineKey, card: Pick<BoardCard, "name" | "sub">): Draft {
  const { setupRows, items } = workStore(pipeline).get();
  if (setupRows === null || isExample(pipeline, runs.of(pipeline).get()))
    return ownWords(pipeline, draftFor(pipeline, card));
  const item = items.find((entry) => entry.name === card.name) ?? itemNamed(pipeline, card.name);
  return ownWords(pipeline, item ? plainDraft(pipeline, item) : draftFor(pipeline, card));
}
