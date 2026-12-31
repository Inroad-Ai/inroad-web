import type { ReactNode } from "react";

import { Spinner } from "@/components/ui/Spinner";

/** Above a list that is still growing. */
export function StillLooking({ children }: { children: ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-2 rounded-card border border-accent-line bg-accent-subtle px-4 py-3 text-sm">
      <Spinner />
      <p role="status" className="text-ink">
        {children}
      </p>
    </div>
  );
}
