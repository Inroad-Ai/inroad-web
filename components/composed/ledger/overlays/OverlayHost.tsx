"use client";

import { useEffect } from "react";
import type { ComponentType } from "react";

import { usePathname } from "next/navigation";

import { closeEverything, uiStore } from "@/lib/ledger/ui-store";
import type { OverlayKey } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { TipLayer } from "./TipLayer";
import { ToastLayer } from "./ToastLayer";

export interface LayerProps {
  /** What the panel or dialog is about, for example the number of a row. */
  arg?: string;
}
export type LayerMap = Record<string, ComponentType<LayerProps>>;

interface OverlayHostProps {
  panels: LayerMap;
  dialogs: LayerMap;
  overlays?: Record<OverlayKey, ComponentType>;
}

/** Draws whichever panel, dialog or overlay is open. Screens open them through ui-store. */
export function OverlayHost({ panels, dialogs, overlays }: OverlayHostProps) {
  const ui = useStore(uiStore);
  const path = usePathname();
  useEffect(() => closeEverything, [path]);
  const Panel = ui.panel ? panels[ui.panel.name] : undefined;
  const Dialog = ui.dialog ? dialogs[ui.dialog.name] : undefined;
  const Overlay = ui.overlay ? overlays?.[ui.overlay] : undefined;
  return (
    <>
      {Panel ? (
        <Panel key={`${ui.panel?.name}-${ui.panel?.arg ?? ""}`} arg={ui.panel?.arg} />
      ) : null}
      {Overlay ? <Overlay /> : null}
      {Dialog ? <Dialog arg={ui.dialog?.arg} /> : null}
      <ToastLayer />
      <TipLayer />
    </>
  );
}
