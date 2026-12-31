"use client";

import { IconButton } from "@/components/ui/IconButton";
import { Ic } from "@/components/ui/kit";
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
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-3 border-b border-line px-5 py-3">
        <span className="text-accent">
          <Ic n="target" />
        </span>
        <h2 className="min-w-0 flex-1 truncate text-base font-sans-semibold text-ink">
          Find customers for a product
        </h2>
        <IconButton label="Close" onClick={onClose}>
          <Ic n="x" size="s" />
        </IconButton>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
        {target ? (
          <LiveBuild key={target.productId} target={target} />
        ) : (
          <ProductLauncher goalId={goalId} onStarted={onStarted} onCancel={onClose} />
        )}
      </div>
    </div>
  );
}
