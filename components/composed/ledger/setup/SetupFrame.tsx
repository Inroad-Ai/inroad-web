"use client";

import type { ReactNode } from "react";

import type { PipelineKey } from "@/lib/ledger/types";

import { OverlayHost } from "../overlays/OverlayHost";
import { PipelineProvider } from "../shell/PipelineContext";

import { SETUP_DIALOGS, SETUP_PANELS } from "./panels/layers";

/** Everything a setup screen needs around it: the pipeline it is about and its panels. */
export function SetupFrame({ pipeline, children }: { pipeline: PipelineKey; children: ReactNode }) {
  return (
    <PipelineProvider pipeline={pipeline}>
      {children}
      <OverlayHost panels={SETUP_PANELS} dialogs={SETUP_DIALOGS} />
    </PipelineProvider>
  );
}
