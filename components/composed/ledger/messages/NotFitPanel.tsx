"use client";

import type { LayerProps } from "../overlays/OverlayHost";
import { SidePanel } from "../overlays/SidePanel";

export function NotFitPanel({ arg }: LayerProps) {
  return <SidePanel title="NotFitPanel">{arg}</SidePanel>;
}
