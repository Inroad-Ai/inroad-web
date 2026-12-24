"use client";

import type { LayerProps } from "../overlays/OverlayHost";
import { SidePanel } from "../overlays/SidePanel";

export function ItemPanel({ arg }: LayerProps) {
  return <SidePanel title="ItemPanel">{arg}</SidePanel>;
}
