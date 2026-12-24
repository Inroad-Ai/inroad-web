"use client";

import type { LayerProps } from "../overlays/OverlayHost";
import { SidePanel } from "../overlays/SidePanel";

export function RefinePanel({ arg }: LayerProps) {
  return <SidePanel title="RefinePanel">{arg}</SidePanel>;
}
