import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Skeleton } from "@/components/ui/Skeleton";
import { isSessionEnded } from "@/lib/load-failure";

export function BoardLoading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-4">
      <Skeleton className="h-7 w-64 rounded-md" />
      <div className="flex gap-3 overflow-hidden xl:grid xl:grid-cols-board">
        {[3, 3, 1, 1, 2].map((cards, column) => (
          <div
            key={column}
            className="w-4/5 shrink-0 space-y-2 rounded-card bg-mist p-3 sm:w-60 xl:w-auto"
          >
            <Skeleton className="h-4 w-24" />
            {Array.from({ length: cards }, (_, card) => (
              <Skeleton key={card} className="h-28 w-full rounded-card" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function BoardEmpty() {
  return (
    <div className="grid items-center gap-10 py-10 lg:grid-cols-2">
      <div>
        <span className="grid h-16 w-16 place-items-center rounded-card bg-accent-subtle text-accent">
          <Ic n="kanban" size="l" />
        </span>
        <h2 className="mt-4 text-2xl font-sans-semibold text-ink">No conversation yet</h2>
        <p className="mb-5 mt-2 text-base text-ink-muted">
          A card appears here once there is a message for someone.
        </p>
        <Button href="/contacts" className="max-sm:h-11">
          See who to write to
        </Button>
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

export function BoardFailed({ message, onRetry }: { message: string; onRetry: () => void }) {
  if (isSessionEnded(message)) {
    return <ErrorBlock what="your conversations" message={message} onRetry={onRetry} />;
  }
  return (
    <div role="alert" className="grid justify-items-center py-20 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-card bg-warning-subtle text-warning">
        <Ic n="plug" size="l" />
      </span>
      <h2 className="mt-5 text-2xl font-sans-semibold text-ink">Your cards did not open</h2>
      <p className="mb-6 mt-2 text-base text-ink-muted">Nothing is lost.</p>
      <Button onClick={onRetry} className="max-sm:h-11">
        Open it again
      </Button>
    </div>
  );
}
