import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";

/** Nothing is running: what happened last, and what to start next. */
export function NothingRunning({
  children = "Searches show here while they work, with what they find.",
  action,
}: {
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-card border border-line bg-surface p-5">
      <div className="min-w-0 flex-1 basis-56">
        <h2 className="text-base font-sans-semibold text-ink">Nothing is running right now</h2>
        <p className="mt-0.5 text-sm text-ink-muted">{children}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {action ?? (
          <Button href="/overview" size="sm" variant="quiet">
            Go to Home
          </Button>
        )}
      </div>
    </section>
  );
}
