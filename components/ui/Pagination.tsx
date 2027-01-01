import { pageText, pageWindow } from "@/lib/list-page";

import { Ic } from "./kit";

const BUTTON =
  "grid h-8 min-w-8 place-items-center rounded-sm px-2 text-sm tabular-nums transition-colors duration-fast touch:h-11 touch:min-w-11 disabled:pointer-events-none disabled:opacity-40";

function Step({
  label,
  back = false,
  disabled,
  onClick,
}: {
  label: string;
  back?: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`${BUTTON} border border-line-strong bg-surface text-ink hover:bg-surface-raised`}
    >
      <span aria-hidden className={back ? "rotate-180" : undefined}>
        <Ic n="arrow" size="s" />
      </span>
    </button>
  );
}

/** Under every long list: what is on screen, and arrows around the page numbers. A phone has
 * room for "Page 3 of 10" between the arrows. Renders nothing when one page is enough. */
export function Pagination({
  page,
  pageCount,
  total,
  pageSize,
  onChange,
}: {
  page: number;
  pageCount: number;
  total: number;
  pageSize: number;
  onChange: (page: number) => void;
}) {
  if (pageCount <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p role="status" className="text-sm text-ink-muted">
        {pageText(page, pageSize, total)}
      </p>
      <div className="flex items-center gap-1">
        <Step back label="Previous page" disabled={page === 1} onClick={() => onChange(page - 1)} />
        <p className="px-2 text-sm text-ink sm:hidden">{`Page ${page} of ${pageCount}`}</p>
        <ul className="flex items-center gap-1 max-sm:hidden">
          {pageWindow(page, pageCount).map((n, index) => (
            <li key={n ?? `skip-${index}`}>
              {n === null ? (
                <span aria-hidden className="grid h-8 w-6 place-items-center text-ink-muted">
                  …
                </span>
              ) : (
                <button
                  type="button"
                  aria-label={`Page ${n}`}
                  aria-current={n === page ? "page" : undefined}
                  onClick={() => onChange(n)}
                  className={`${BUTTON} ${
                    n === page
                      ? "bg-accent font-sans-semibold text-on-ink"
                      : "text-ink hover:bg-surface-raised"
                  }`}
                >
                  {n}
                </button>
              )}
            </li>
          ))}
        </ul>
        <Step label="Next page" disabled={page === pageCount} onClick={() => onChange(page + 1)} />
      </div>
    </nav>
  );
}
