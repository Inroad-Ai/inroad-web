import { Skeleton } from "@/components/ui/Skeleton";

/** The shape of what is coming, so nothing jumps when it arrives. Each one fills the box it is
 * in and never sets a width of its own, so it stays inside a page, a card or a side panel. */

const times = (count: number) => Array.from({ length: count }, (_, index) => index);

const FRAME = "rounded-card border border-line bg-surface";

function Row() {
  return (
    <div className="flex min-w-0 items-center gap-3 border-t border-line px-4 py-3.5 first:border-t-0">
      <Skeleton className="h-9 w-9 shrink-0 rounded-md" />
      <div className="grid min-w-0 flex-1 gap-2">
        <Skeleton className="h-3 w-2/5" />
        <Skeleton className="h-2.5 w-3/4" />
      </div>
      <Skeleton className="h-6 w-16 shrink-0" />
    </div>
  );
}

function Lines({ widths }: { widths: string[] }) {
  return (
    <div className="grid min-w-0 gap-2.5">
      {widths.map((width) => (
        <Skeleton key={width} className={`h-2.5 ${width}`} />
      ))}
    </div>
  );
}

/** Rows of a list or a table. */
export function ListSkeleton({ label, rows = 6 }: { label: string; rows?: number }) {
  return (
    <div role="status" aria-label={label} className={`min-w-0 overflow-hidden ${FRAME}`}>
      {times(rows).map((row) => (
        <Row key={row} />
      ))}
    </div>
  );
}

/** One full card. */
export function CardSkeleton() {
  return (
    <div className={`grid h-full min-w-0 content-start gap-4 p-4 ${FRAME}`}>
      <div className="flex min-w-0 items-center gap-3">
        <Skeleton className="h-10 w-10 shrink-0 rounded-md" />
        <div className="grid min-w-0 flex-1 gap-2">
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-2.5 w-1/3" />
        </div>
      </div>
      <Lines widths={["w-full", "w-4/5"]} />
    </div>
  );
}

/** One small card: a picture, a name and a line. */
export function SmallCardSkeleton() {
  return (
    <div className={`flex h-full min-w-0 items-center gap-3 p-3.5 ${FRAME}`}>
      <Skeleton className="h-9 w-9 shrink-0 rounded-nest" />
      <div className="grid min-w-0 flex-1 gap-2">
        <Skeleton className="h-3 w-2/5" />
        <Skeleton className="h-2.5 w-3/5" />
      </div>
    </div>
  );
}

/** Cards side by side where there is room for two. */
export function CardsSkeleton({ label, cards = 4 }: { label: string; cards?: number }) {
  return (
    <div role="status" aria-label={label} className="measured min-w-0">
      <div className="grid grid-cols-1 gap-3 pair:grid-cols-2">
        {times(cards).map((card) => (
          <CardSkeleton key={card} />
        ))}
      </div>
    </div>
  );
}

/** One record: what it is on the left, its people and facts on the right. */
export function RecordSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="measured min-w-0">
      <div className="grid grid-cols-1 gap-6 split:grid-cols-main-side">
        <div className="grid min-w-0 content-start gap-6">
          <div className={`p-4 ${FRAME}`}>
            <Lines widths={["w-1/3", "w-full", "w-11/12", "w-2/3"]} />
          </div>
          <div className={`p-4 ${FRAME}`}>
            <Lines widths={["w-1/4", "w-5/6", "w-3/4", "w-4/6", "w-3/5"]} />
          </div>
        </div>
        <div className="grid min-w-0 content-start gap-6">
          <div className={FRAME}>
            <Row />
            <Row />
          </div>
          <div className={`p-4 ${FRAME}`}>
            <Lines widths={["w-1/2", "w-3/4", "w-2/3"]} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** A page with its main part and a side column. */
export function PageSkeleton({ label }: { label: string }) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-main-side">
      <ListSkeleton label={label} />
      <div aria-hidden className={`h-fit p-4 ${FRAME}`}>
        <Lines widths={["w-1/2", "w-full", "w-3/4", "w-2/3"]} />
      </div>
    </div>
  );
}
