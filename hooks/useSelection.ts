"use client";

import { useCallback, useMemo, useState } from "react";

/** Which rows are ticked. Ids that leave the list are dropped, so a bulk action never reaches a hidden row. */
export function useSelection(visibleIds: readonly string[]) {
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());

  const selected = useMemo(() => visibleIds.filter((id) => picked.has(id)), [visibleIds, picked]);

  const toggle = useCallback(
    (id: string) =>
      setPicked((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      }),
    [],
  );

  const allSelected = visibleIds.length > 0 && selected.length === visibleIds.length;

  const toggleAll = useCallback(
    () => setPicked(allSelected ? new Set() : new Set(visibleIds)),
    [allSelected, visibleIds],
  );

  const clear = useCallback(() => setPicked(new Set()), []);

  return {
    selected,
    isSelected: (id: string) => picked.has(id),
    toggle,
    toggleAll,
    allSelected,
    clear,
  };
}
