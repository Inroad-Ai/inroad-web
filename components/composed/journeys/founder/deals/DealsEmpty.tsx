"use client";

import { useAsk } from "@/components/composed/ask/AskProvider";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { FEATURES } from "@/lib/features";

export function DealsEmpty() {
  const { show } = useAsk();
  return (
    <div className="grid items-center gap-10 py-10 lg:grid-cols-2">
      <div>
        <span className="grid h-16 w-16 place-items-center rounded-card bg-accent-subtle text-accent">
          <Ic n="kanban" size="l" />
        </span>
        <h2 className="mt-4 text-2xl font-sans-semibold text-ink">No deal yet</h2>
        <p className="mb-5 mt-2 text-base text-ink-muted">
          A card appears here when you send your first message.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button href="/messages" className="max-sm:h-11">
            Read the first email
          </Button>
          {FEATURES.askInroad ? (
            <Button
              variant="quiet"
              className="max-sm:h-11"
              icon={<Ic n="mic" size="s" />}
              onClick={() => show(undefined, { talk: true })}
            >
              Or say what you need
            </Button>
          ) : null}
        </div>
      </div>
      <div
        aria-hidden
        className="hidden rounded-card border border-line bg-paper p-5 shadow-pop lg:block"
      >
        <p className="mb-3 text-xs text-ink-faint">It will look like this</p>
        <div className="grid grid-cols-3 gap-3">
          {[3, 2, 1].map((cards) => (
            <div key={cards} className="min-h-96 space-y-3 rounded-card bg-mist p-3">
              <div className="h-3 w-1/2 rounded-full bg-surface-raised" />
              {Array.from({ length: cards }, (_, card) => (
                <div key={card} className="h-20 rounded-md bg-paper" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
