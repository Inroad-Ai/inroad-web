"use client";

import type { LayerProps } from "../overlays/OverlayHost";
import { SidePanel } from "../overlays/SidePanel";

export function AskPanel({ arg }: LayerProps) {
  return <SidePanel title="AskPanel">{arg}</SidePanel>;
}
