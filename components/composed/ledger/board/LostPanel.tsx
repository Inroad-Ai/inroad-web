"use client";

import type { LayerProps } from "../overlays/OverlayHost";
import { SidePanel } from "../overlays/SidePanel";

export function LostPanel({ arg }: LayerProps) {
  return <SidePanel title="LostPanel">{arg}</SidePanel>;
}
