"use client";

import { setWatching } from "@/lib/ledger/list-actions";
import type { Item } from "@/lib/ledger/types";
import { showToast } from "@/lib/ledger/ui-store";

import { usePipeline } from "../shell/PipelineContext";

export function WatchSwitch({ item }: { item: Item }) {
  const { pipeline } = usePipeline();
  const on = Boolean(item.watching);
  const turn = () => {
    const undo = setWatching(pipeline, [item], !on);
    showToast(on ? `We stop watching ${item.name}` : `We tell you when ${item.name} changes`, undo);
  };
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={`Watch ${item.name}`}
      className={on ? "swi on" : "swi"}
      onClick={turn}
    >
      <i />
    </button>
  );
}
