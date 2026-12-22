import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";

/** Appears above a list when rows are ticked: the count, the actions for those rows, and a way to clear. */
export function BulkBar({
  count,
  onClear,
  children,
}: {
  count: number;
  onClear: () => void;
  children: ReactNode;
}) {
  if (count === 0) return null;
  return (
    <div
      role="region"
      aria-label="Actions for selected rows"
      className="sticky top-14 z-10 mb-3 flex animate-fade-in flex-wrap items-center gap-2 rounded-md bg-ink px-3 py-2 text-on-ink"
    >
      <p className="mr-auto text-sm font-sans-semibold">{count} selected</p>
      {children}
      <Button
        size="xs"
        variant="ghost"
        className="!text-on-ink/80 hover:!bg-on-ink/10 hover:!text-on-ink"
        onClick={onClear}
      >
        Clear
      </Button>
    </div>
  );
}
