import { createStore } from "./create-store";
import { MORE } from "./list-more";
import type { MoreQuery } from "./list-more";
import { searchPool } from "./list-pool";
import type { PipelineKey } from "./types";
import { addFound } from "./work-new";
import { workStore } from "./work";

interface ListSearch {
  /** The pipeline that is searching now, with what it looks for. */
  running: { pipeline: PipelineKey; query: MoreQuery } | null;
  /** The last search of this pipeline found nothing new. */
  nothing: PipelineKey | null;
}

/** Not saved: a search does not go on after the page was closed. */
export const listSearch = createStore<ListSearch>({ running: null, nothing: null });

const MOST = 3;

export const startSearch = (pipeline: PipelineKey, query: MoreQuery) =>
  listSearch.set({ running: { pipeline, query }, nothing: null });
export const stopSearch = () => listSearch.set({ running: null, nothing: null });
export const forgetNothing = () => listSearch.set((now) => ({ ...now, nothing: null }));

export interface Found {
  names: string[];
  undo: () => void;
}

/** Puts what fits into the list. When the first choice has nothing new, the wider search counts. */
export function finishSearch(): Found | null {
  const { running } = listSearch.get();
  if (!running) return null;
  const { pipeline, query } = running;
  const known = workStore(pipeline).get().items;
  const exact = searchPool(pipeline, query.choices, query.place, known);
  const wide = known.length
    ? []
    : searchPool(
        pipeline,
        MORE[pipeline].groups.flatMap((group) => group.options),
        "Anywhere",
        known,
      );
  const found = (exact.length ? exact : wide).slice(0, MOST);
  listSearch.set({ running: null, nothing: found.length ? null : pipeline });
  if (!found.length) return null;
  return { names: found.map((item) => item.name), undo: addFound(pipeline, found) };
}
