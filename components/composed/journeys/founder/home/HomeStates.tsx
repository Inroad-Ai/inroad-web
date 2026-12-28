import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Skeleton } from "@/components/ui/Skeleton";

export function HomeLoading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-4">
      <Skeleton className="h-7 w-64 rounded-md" />
      <Skeleton className="h-24 w-full rounded-card" />
      <div className="grid gap-4 lg:grid-cols-main-side">
        <Skeleton className="h-64 w-full rounded-card" />
        <Skeleton className="h-64 w-full rounded-card" />
      </div>
    </div>
  );
}

export function HomeFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex gap-3 rounded-card border border-warning/30 bg-warning-subtle px-4 py-4"
    >
      <span className="shrink-0 text-warning">
        <Ic n="plug" />
      </span>
      <div>
        <p className="font-sans-semibold text-ink">We could not get today&apos;s news</p>
        <p className="mt-1 text-sm text-ink-muted">Nothing is lost, and nothing was sent.</p>
        <Button size="sm" className="mt-3" onClick={onRetry}>
          Get today&apos;s news
        </Button>
      </div>
    </div>
  );
}
