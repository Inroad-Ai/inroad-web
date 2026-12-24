"use client";

import type { LayerProps } from "../overlays/OverlayHost";
import { SidePanel } from "../overlays/SidePanel";

export function MorePanel({ arg }: LayerProps) {
  return <SidePanel title="MorePanel">{arg}</SidePanel>;
}
