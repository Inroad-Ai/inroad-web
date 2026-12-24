"use client";

import type { LayerProps } from "../overlays/OverlayHost";
import { SidePanel } from "../overlays/SidePanel";

export function SourcePanel({ arg }: LayerProps) {
  return <SidePanel title="SourcePanel">{arg}</SidePanel>;
}
