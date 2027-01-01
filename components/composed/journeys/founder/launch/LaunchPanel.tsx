"use client";

import { Ic } from "@/components/ui/kit";
import { PanelFrame } from "@/components/ui/SidePanel";
import type { ProductRef } from "@/lib/data/founder";

import { LiveBuild } from "./LiveBuild";
import { ProductLauncher } from "./ProductLauncher";

export function LaunchPanel({
  goalId,
  target,
  onStarted,
  onClose,
}: {
  goalId: string;
  /** The product just added; null while the founder is still saying what it is. */
  target: ProductRef | null;
  onStarted: (target: ProductRef) => void;
  onClose: () => void;
}) {
  return (
    <PanelFrame
      title="Find customers for a product"
      lead={
        <span className="self-center text-accent">
          <Ic n="target" />
        </span>
      }
      onClose={onClose}
    >
      {target ? (
        <LiveBuild key={target.productId} target={target} />
      ) : (
        <ProductLauncher
          goalId={goalId}
          onStarted={onStarted}
          onCancel={onClose}
          onLeave={onClose}
        />
      )}
    </PanelFrame>
  );
}
