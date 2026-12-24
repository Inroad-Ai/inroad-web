import type { z } from "zod";

import { createStore } from "./create-store";
import type { LedgerStore } from "./create-store";
import type { PipelineKey } from "./types";

export interface PipelineStores<T> {
  of: (pipeline: PipelineKey) => LedgerStore<T>;
  /** Applies a change and returns a function that takes it back. */
  change: (pipeline: PipelineKey, change: (current: T) => T) => () => void;
}

/** One saved store for each pipeline. */
export function perPipeline<T>(
  name: string,
  schema: z.ZodType<T>,
  initial: (pipeline: PipelineKey) => T,
): PipelineStores<T> {
  const make = (key: PipelineKey) =>
    createStore<T>(initial(key), { key: `${name}-1-${key}`, schema });
  const stores: Record<PipelineKey, LedgerStore<T>> = {
    find: make("find"),
    job: make("job"),
    meet: make("meet"),
    map: make("map"),
  };
  return {
    of: (pipeline) => stores[pipeline],
    change: (pipeline, change) => {
      const store = stores[pipeline];
      const before = store.get();
      store.set(change);
      return () => store.set(before);
    },
  };
}
