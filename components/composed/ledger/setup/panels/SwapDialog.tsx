"use client";

import { useRouter } from "next/navigation";

import { INFO } from "@/lib/ledger/data";
import { sessionStore } from "@/lib/ledger/session";
import { begin } from "@/lib/ledger/setup-begin";
import { resultRows, runs } from "@/lib/ledger/setup-run";
import { setupStore } from "@/lib/ledger/setup-store";
import { PIPELINE_KEYS } from "@/lib/ledger/types";
import { closeDialog } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import type { LayerProps } from "../../overlays/OverlayHost";
import { Dialog } from "../../overlays/Dialog";
import { Button } from "../../ui/Button";
import { stepHref } from "../use-setup-nav";

/** Asked when the same pipeline already has results for another request. */
export function SwapDialog({ arg }: LayerProps) {
  const router = useRouter();
  const setup = useStore(setupStore);
  const session = useStore(sessionStore);
  const pipeline = PIPELINE_KEYS.find((key) => key === arg) ?? "find";
  const run = useStore(runs.of(pipeline));
  const { unit } = INFO[pipeline];
  const count = resultRows(pipeline, run).length;
  const start = () => {
    const { text, file } = setup;
    const known = session.started.length > 0;
    const result = begin({ text, file, picked: pipeline, known }, session.email, Date.now());
    closeDialog();
    if (result.started) router.push(stepHref("live", result.started));
    else router.replace(stepHref("say", pipeline, result.why === "empty" ? "" : result.why));
  };
  return (
    <Dialog
      title="Start again with a new request?"
      actions={
        <>
          <Button look="primary" onClick={start}>
            Start the new one
          </Button>
          <Button
            data-autofocus=""
            onClick={() => {
              closeDialog();
              router.push(stepHref("live", pipeline));
            }}
          >
            Keep what I have
          </Button>
        </>
      }
    >
      Your {count} {unit} stay in your account. You can open them again from the new results.
    </Dialog>
  );
}
