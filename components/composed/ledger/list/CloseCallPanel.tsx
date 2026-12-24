"use client";

import type { LayerProps } from "../overlays/OverlayHost";
import { SidePanel } from "../overlays/SidePanel";

export function CloseCallPanel({ arg }: LayerProps) {
  return <SidePanel title="CloseCallPanel">{arg}</SidePanel>;
}
