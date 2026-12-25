"use client";

import { changeSettings } from "@/lib/ledger/settings-log";
import { settingsStores } from "@/lib/ledger/settings-store";
import type { Settings } from "@/lib/ledger/settings-store";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";

export function useSettings() {
  const { pipeline } = usePipeline();
  const settings = useStore(settingsStores.of(pipeline));
  /** Saves at once. With words, a note offers to take it back. */
  const save = (change: Partial<Settings>, said = "") => {
    const undo = changeSettings(pipeline, change);
    if (said) showToast(said, undo);
  };
  return { settings, save };
}
