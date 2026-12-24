import { z } from "zod";

import { createStore } from "./create-store";
import type { PipelineKey } from "./types";
import { changeWork, log } from "./work";

const schema = z.object({ connected: z.boolean() });

/** One assistant for all pipelines, because it signs in as the person. */
export const assistantStore = createStore({ connected: false }, { key: "assistant-1", schema });

export function connectAssistant(pipeline: PipelineKey, connected: boolean): () => void {
  const before = assistantStore.get();
  assistantStore.set({ connected });
  const undoLog = changeWork(pipeline, (work) =>
    log(
      work,
      connected ? "You connected your AI assistant" : "You disconnected your AI assistant",
      connected ? "It can read, and never sends" : "It cannot read anything now",
    ),
  );
  return () => {
    assistantStore.set(before);
    undoLog();
  };
}
