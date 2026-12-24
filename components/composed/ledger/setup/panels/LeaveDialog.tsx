"use client";

import { finishLater } from "@/lib/ledger/setup-finish";
import { isRunning, patchRun, runs } from "@/lib/ledger/setup-run";
import { closeDialog } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { Dialog } from "../../overlays/Dialog";
import { Button } from "../../ui/Button";
import { useNow } from "../use-now";

import { useSetupScreen } from "./use-setup-screen";

/** Leaving is always safe. While we work, we say that the work goes on. */
export function LeaveDialog() {
  const { pipeline, go, step } = useSetupScreen();
  const run = useStore(runs.of(pipeline));
  const now = useNow(true, 500);
  const running = step === "live" && now > 0 && isRunning(run, now);
  const leave = () => {
    if (running) patchRun(pipeline, { emailMe: true });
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
