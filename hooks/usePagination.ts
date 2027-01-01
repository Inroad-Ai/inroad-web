"use client";

import { useEffect, useMemo, useState } from "react";

/** Slices a list into pages. Falls back to the last page when filtering shrinks the list.
 * `resetOn` changes with the search and filters, and takes the reader back to the first page. */
export function usePagination<T>(items: readonly T[], pageSize: number, resetOn = "") {
  const [at, setAt] = useState({ page: 1, resetOn });
  const page = at.resetOn === resetOn ? at.page : 1;
  const setPage = (next: number) => setAt({ page: next, resetOn });
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));

  useEffect(() => {
    if (page > pageCount) setAt({ page: pageCount, resetOn });
  }, [page, pageCount, resetOn]);

  const pageItems = useMemo(
    () => items.slice((page - 1) * pageSize, page * pageSize),
    [items, page, pageSize],
  );

  return { page, setPage, pageCount, pageItems, total: items.length, pageSize };
}
