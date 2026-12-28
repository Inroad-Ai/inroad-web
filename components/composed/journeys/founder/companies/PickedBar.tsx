import { Button } from "@/components/ui/Button";
import type { ProductRef } from "@/lib/data/founder";
import { MOST_COMPARED } from "@/lib/founder/companies";

import { NotAFitCompany } from "../live/NotAFitCompany";

/** What can be done with the ticked companies. */
export function PickedBar({
  target,
  names,
  compareHref,
  emailsHref,
  onDownload,
  onClear,
}: {
  target: ProductRef;
  /** The ticked companies. */
  names: string[];
  /** Null until two are ticked. */
  compareHref: string | null;
  /** Null when none of them has an email yet. */
  emailsHref: string | null;
  onDownload: () => void;
  onClear: () => void;
}) {
  const count = names.length;
  return (
    <div
      role="region"
      aria-label="Picked companies"
      className="sticky bottom-3 mt-3 max-md:bottom-24 flex flex-wrap items-center gap-2 rounded-card border border-accent-line bg-surface px-4 py-3 shadow-pop"
    >
      <p className="mr-auto text-sm font-sans-semibold text-ink">{count} picked</p>
      {compareHref ? (
        <Button size="sm" href={compareHref}>
          {count > MOST_COMPARED ? `Compare the first ${MOST_COMPARED}` : "Side by side"}
        </Button>
      ) : (
        <span className="text-sm text-ink-muted">Pick one more to compare</span>
      )}
      {emailsHref ? (
        <Button size="sm" variant="quiet" href={emailsHref}>
          Read their emails
        </Button>
      ) : null}
      <Button size="sm" variant="quiet" onClick={onDownload}>
        Download these
      </Button>
      <NotAFitCompany target={target} names={names} onDone={onClear} />
      <Button size="sm" variant="ghost" onClick={onClear}>
        Clear
      </Button>
    </div>
  );
}
