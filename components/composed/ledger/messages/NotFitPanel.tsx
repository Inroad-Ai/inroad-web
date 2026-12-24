"use client";

import type { PipelineKey } from "@/lib/ledger/types";
import { closePanel, showToast } from "@/lib/ledger/ui-store";
import { dropMessage } from "@/lib/ledger/work-write";

import type { LayerProps } from "../overlays/OverlayHost";
import { SidePanel } from "../overlays/SidePanel";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";

const REASONS: Record<PipelineKey, string[]> = {
  find: [
    "Wrong kind of company",
    "Wrong person to write to",
    "They already know us",
    "The reason is weak",
  ],
  job: [
    "Not the work I want",
    "Too far away",
    "They ask for more than I have",
    "The pay is too low",
  ],
  meet: ["We have nothing in common", "I know them already", "I cannot help them", "Not this year"],
  map: [
    "Not part of this market",
    "I have this answer already",
    "Wrong person to ask",
    "Ask someone closer to patients",
  ],
};

/** Asks why a message should not go out, then drops it. `arg` is the id of the message. */
export function NotFitPanel({ arg }: LayerProps) {
  const { pipeline } = usePipeline();
  const { messages } = useWork();
  const message =
    messages.find((entry) => entry.id === arg) ??
    messages.find((entry) => entry.status === "waiting");
  const drop = (reason: string) => {
    closePanel();
    if (!message) return;
    showToast(`${message.about} is out`, dropMessage(pipeline, message, reason));
  };
  return (
    <SidePanel
      title="Why is it not a fit?"
      footer={
        <Button look="quiet" onClick={() => drop("")}>
          Skip without a reason
        </Button>
      }
    >
      <p className="mu">
        {message ? `${message.about} leaves your list. ` : ""}Your reason stays in History, and you
        can undo it.
      </p>
      <div className="cks cl1">
        {REASONS[pipeline].map((reason) => (
          <button key={reason} type="button" className="ck" onClick={() => drop(reason)}>
            {reason}
          </button>
        ))}
      </div>
    </SidePanel>
  );
}
