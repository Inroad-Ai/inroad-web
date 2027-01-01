/** How a long list is cut into pages, the same everywhere. */

/** Rows of a table or a list. */
export const ROWS_PAGE = 10;
/** Cards, which fill rows of two and of three. */
export const CARDS_PAGE = 12;
/** A list shorter than this is read faster than it is searched, so it gets no tools. */
export const TOOLS_FROM = 4;

/** Whether a list is long enough for a search bar and filters. */
export const needsTools = (total: number): boolean => total >= TOOLS_FROM;

const EDGE = 2;
const EVERY_PAGE_FITS = 7;

/** The page numbers to show, `null` where some are skipped: 1 2 … 9 10. A skip is never put in
 * place of a single page, since its number takes no more room. */
export function pageWindow(page: number, pageCount: number): (number | null)[] {
  const all = Array.from({ length: Math.max(0, pageCount) }, (_, index) => index + 1);
  if (pageCount <= EVERY_PAGE_FITS) return all;
  const kept = all.filter((n) => n <= EDGE || n > pageCount - EDGE || Math.abs(n - page) <= 1);
  return kept.flatMap((n, index) => {
    const before = kept[index - 1] ?? 0;
    if (n - before === 1) return [n];
    return n - before === 2 ? [n - 1, n] : [null, n];
  });
}

/** "Showing 11 to 20 of 34". */
export function pageText(page: number, pageSize: number, total: number): string {
  const from = (page - 1) * pageSize + 1;
  return `Showing ${from} to ${Math.min(total, page * pageSize)} of ${total}`;
}
