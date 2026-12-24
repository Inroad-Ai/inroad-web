"use client";

import type { LayerProps } from "../overlays/OverlayHost";
import { SidePanel } from "../overlays/SidePanel";

export function TaskPanel({ arg }: LayerProps) {
  return <SidePanel title="TaskPanel">{arg}</SidePanel>;
}
