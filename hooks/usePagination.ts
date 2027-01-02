"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { moveTo } from "@/lib/paging";

/** Slices a list into pages. Falls back to the last page when filtering shrinks the list.
 * `resetOn` changes with the search and filters, and takes the reader back to the first page. */
export function usePagination<T>(items: readonly T[], pageSize: number, resetOn = "") {
  const [at, setAt] = useState({ page: 1, resetOn });
  const page = at.resetOn === resetOn ? at.page : 1;
  // The same function on every render, so an effect can depend on it.
  const setPage = useCallback((next: number) => setAt(moveTo(next, resetOn)), [resetOn]);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount, setPage]);

  const pageItems = useMemo(
    () => items.slice((page - 1) * pageSize, page * pageSize),
    [items, page, pageSize],
  );

  return { page, setPage, pageCount, pageItems, total: items.length, pageSize };
}
