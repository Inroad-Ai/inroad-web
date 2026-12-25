"use client";

import { finishLater } from "@/lib/ledger/setup-finish";
import { patchRun } from "@/lib/ledger/setup-run";
import { patchSetup } from "@/lib/ledger/setup-store";
import { closeDialog } from "@/lib/ledger/ui-store";

import type { LayerProps } from "../../overlays/OverlayHost";
import { Dialog } from "../../overlays/Dialog";
import { Button } from "../../ui/Button";

import { useSetupScreen } from "./use-setup-screen";

/**
 * Leaving is always safe. While we work, we say that the work goes on. The question is the one of
 * the moment it opened, so its buttons do not move when the work is done.
 */
export function LeaveDialog({ arg }: LayerProps) {
  const { pipeline, go, step } = useSetupScreen();
  const running = arg === "running";
  const leave = () => {
    if (running) patchRun(pipeline, { emailMe: true });
    patchSetup({ leftFrom: step });
    finishLater(pipeline);
    closeDialog();
    go("say", "left");
  };
  return (
    <Dialog
      title={running ? "Leave while we work?" : "Leave setup?"}
      actions={
        <>
          <Button look="primary" onClick={leave}>
            {running ? "Leave and email me" : "Leave"}
          </Button>
          <Button data-autofocus="" onClick={closeDialog}>
            Stay
          </Button>
        </>
      }
    >
      {running
        ? "We keep going. Your results wait for you, and we can email you when they are ready."
        : "Everything is saved. You come back to this exact screen."}
    </Dialog>
  );
}
