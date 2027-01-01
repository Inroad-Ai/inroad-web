import { ListSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Skeleton } from "@/components/ui/Skeleton";
import type { BlockingFilter } from "@/lib/data/meet-list";

/** An idea of what the list will look like, before there is one. */
function SkeletonRows({ rows = 6 }: { rows?: number }) {
  return (
    <div
      aria-hidden
      className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface"
    >
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex h-14 items-center gap-3 px-3">
          <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
          <Skeleton className="h-3.5 w-32 shrink-0" />
          <Skeleton className="h-3.5 flex-1" />
          <Skeleton className="h-6 w-24 shrink-0 max-sm:hidden" />
        </div>
      ))}
    </div>
  );
}

export function ListLoading() {
  return (
    <div className="grid grid-cols-1 gap-4">
      <Skeleton className="h-10 w-80 max-w-full rounded-md" />
      <ListSkeleton label="Loading your people" rows={8} />
    </div>
  );
}

/** Filters that leave nobody: each one, what it hides, and a way to take it away. */
export function NoMatch({
  blocking,
  onRemove,
  onClear,
}: {
  blocking: BlockingFilter[];
  onRemove: (key: BlockingFilter["key"]) => void;
  onClear: () => void;
}) {
  return (
    <div className="rounded-card border border-dashed border-line-strong px-4 py-8 text-center">
      <p className="font-sans-semibold text-ink">
        {blocking.length ? "Nothing passes these filters" : "No one here yet"}
      </p>
      {blocking.length ? (
        <>
          <p className="mt-1 text-sm text-ink-muted">Take one away and see how many come back.</p>
          <ul className="mx-auto mt-4 grid grid-cols-1 max-w-md gap-2">
            {blocking.map((filter) => (
              <li key={filter.key}>
                <button
                  type="button"
                  onClick={() => onRemove(filter.key)}
                  className="flex min-h-11 w-full items-center gap-2 rounded-sm border border-solid border-line px-3 text-left text-sm text-ink hover:bg-surface-raised"
                >
                  <Ic n="x" size="s" />
                  <span className="min-w-0 flex-1 truncate">{filter.label}</span>
                  <span className="text-ink-muted">brings back {filter.back}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <Button size="sm" variant="quiet" className="border-solid mt-4 max-sm:h-11" onClick={onClear}>
        {blocking.length ? "Take all filters away" : "See everyone"}
      </Button>
    </div>
  );
}

/** Before anyone is found: what to do, beside what the list will look like. */
export function NobodyYet({ onChange }: { onChange: () => void }) {
  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
      <div className="rounded-card border border-line px-5 py-8">
        <p className="text-xl font-sans-semibold text-ink">Nobody yet</p>
        <p className="mt-2 text-sm text-ink-muted">
          We only list people a public page names. Change who you look for to search again.
        </p>
        <Button size="sm" className="mt-4 max-sm:h-11" onClick={onChange}>
          Change who you look for
        </Button>
      </div>
      <div className="rounded-card border border-line p-4">
        <p className="mb-3 text-sm text-ink-muted">It will look like this</p>
        <SkeletonRows />
      </div>
    </div>
  );
}
