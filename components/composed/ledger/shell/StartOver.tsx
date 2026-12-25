"use client";

import { useState } from "react";

import { resetLedgerPreview } from "@/lib/ledger/create-store";

import { Button } from "../ui/Button";

/** Clears everything saved by the preview in this browser. */
export function StartOver() {
  const [step, setStep] = useState<"ask" | "sure" | "done">("ask");
  if (step === "done") return <p role="status">Everything is back to how it was at the start.</p>;
  if (step === "ask") {
    return (
      <Button icon="undo" onClick={() => setStep("sure")}>
        Start over with fresh example data
      </Button>
    );
  }
  return (
    <div className="sclr" role="group" aria-label="Start over">
      <p>This clears everything you changed in this preview.</p>
      <Button
        look="danger"
        onClick={() => {
          resetLedgerPreview();
          setStep("done");
        }}
      >
        Clear my changes
      </Button>
      <Button onClick={() => setStep("ask")}>Keep them</Button>
    </div>
  );
}
