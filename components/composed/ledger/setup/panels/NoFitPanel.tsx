"use client";

import { othersLikeIt, REASONS, takeOut } from "@/lib/ledger/setup-leave-out";
import { closePanel } from "@/lib/ledger/ui-store";

import type { LayerProps } from "../../overlays/OverlayHost";
import { SidePanel } from "../../overlays/SidePanel";
import { Button } from "../../ui/Button";

import { useSetupScreen } from "./use-setup-screen";

/** Asks why a result does not fit, and takes out the ones the same reason speaks against. */
export function NoFitPanel({ arg = "0" }: LayerProps) {
  const { pipeline, go, step } = useSetupScreen();
  const row = Number(arg);
  const skip = (reason?: (typeof REASONS)[typeof pipeline][number]) => {
    const left = takeOut(pipeline, row, reason);
    closePanel();
    if (!left && step === "first") go("live");
  };
  return (
    <SidePanel
      title="Why is it not a fit?"
      footer={<Button onClick={() => skip()}>Skip without a reason</Button>}
    >
      <p className="mu">Your answer changes the rest of the list.</p>
      <div className="cks cl1">
        {REASONS[pipeline].map((reason) => {
          const more = othersLikeIt(pipeline, row, reason).length;
          return (
            <button key={reason.text} type="button" className="ck" onClick={() => skip(reason)}>
              {reason.text}
              {more ? <small className="ckn">{more} more like it go too</small> : null}
            </button>
          );
        })}
      </div>
    </SidePanel>
  );
}
