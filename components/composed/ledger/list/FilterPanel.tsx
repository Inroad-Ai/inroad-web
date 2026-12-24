"use client";

import type { LayerProps } from "../overlays/OverlayHost";
import { SidePanel } from "../overlays/SidePanel";

export function FilterPanel({ arg }: LayerProps) {
  return <SidePanel title="FilterPanel">{arg}</SidePanel>;
}
