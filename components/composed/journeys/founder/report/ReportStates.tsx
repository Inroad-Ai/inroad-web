import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Skeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";

export function ReportReading({ address }: { address: string }) {
  return (
    <div className="mb-8 grid gap-3">
      <p
        role="status"
        className="flex flex-wrap items-center gap-2 rounded-card border border-accent-line bg-accent-subtle/40 px-4 py-3 text-sm text-ink"
      >
        <Spinner />
        <span className="font-sans-semibold">Reading {address || "your website"}</span>
        <span className="text-ink-muted">You can already use the menu.</span>
      </p>
      <div aria-hidden className="grid gap-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Skeleton className="h-64 w-full rounded-card" />
        <Skeleton className="h-64 w-full rounded-card" />
      </div>
    </div>
  );
}

export function ReportNoSite({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="mb-8">
      <span className="grid h-16 w-16 place-items-center rounded-card bg-accent-subtle text-accent">
        <Ic n="globe" size="l" />
      </span>
      <h2 className="mt-4 text-2xl font-sans-semibold text-ink">No website yet</h2>
      <p className="mb-5 mt-2 text-base text-ink-muted">
        Paste your address. We read it the way a buyer does.
      </p>
      <Button type="button" className="max-sm:h-11" onClick={onAdd}>
        Add my website
      </Button>
    </div>
  );
}

/** A product with a website that was never read, such as one typed in by hand. */
export function ReportUnread({ onRead }: { onRead: () => void }) {
  return (
    <div className="mb-8">
      <span className="grid h-16 w-16 place-items-center rounded-card bg-accent-subtle text-accent">
        <Ic n="globe" size="l" />
      </span>
      <h2 className="mt-4 text-2xl font-sans-semibold text-ink">Your website is not checked yet</h2>
      <p className="mb-5 mt-2 text-base text-ink-muted">
        We open it the way a buyer does and tell you what to fix first.
      </p>
      <Button type="button" className="max-sm:h-11" onClick={onRead}>
        Check my website
      </Button>
    </div>
  );
}

export function ReportFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="mb-8 grid justify-items-center py-10 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-card bg-warning-subtle text-warning">
        <Ic n="plug" size="l" />
      </span>
      <h2 className="mt-5 text-2xl font-sans-semibold text-ink">Your website did not answer</h2>
      <p className="mb-6 mt-2 text-base text-ink-muted">Nothing is lost.</p>
      <Button type="button" onClick={onRetry} className="max-sm:h-11">
        Open it again
      </Button>
    </div>
  );
}
