"use client";

import { settingsStores, withRunTime } from "@/lib/ledger/settings-store";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "./PipelineContext";

/** Puts the saved work times in a sentence that says when we look again. */
export function useRunText(): (text: string) => string {
  const { pipeline } = usePipeline();
  const settings = useStore(settingsStores.of(pipeline));
  return (text) => withRunTime(text, settings);
}
