/** "Showing 11 to 20 of 34" with previous, next and page numbers. Renders nothing when one page is enough. */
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
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const numbers = Array.from({ length: pageCount }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === pageCount || Math.abs(n - page) <= 1,
  );
  const btn =
    "h-8 min-w-8 touch:h-11 touch:min-w-11 rounded-sm px-2 text-sm transition-colors duration-fast disabled:opacity-40 hover:bg-surface-raised";

  return (
    <nav aria-label="Pages" className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-ink-muted">
        Showing {from} to {to} of {total}
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          className={btn}
          disabled={page === 1}
          onClick={() => onChange(page - 1)}
        >
          Previous
        </button>
        {numbers.map((n, i) => (
          <span key={n} className="flex items-center gap-1">
            {i > 0 && n - numbers[i - 1] > 1 ? <span className="text-ink-faint">...</span> : null}
            <button
              type="button"
              aria-current={n === page ? "page" : undefined}
              className={`${btn} ${n === page ? "bg-accent text-on-ink hover:bg-accent" : "text-ink"}`}
              onClick={() => onChange(n)}
            >
              {n}
            </button>
          </span>
        ))}
        <button
          type="button"
          className={btn}
          disabled={page === pageCount}
          onClick={() => onChange(page + 1)}
        >
          Next
        </button>
      </div>
    </nav>
  );
}
