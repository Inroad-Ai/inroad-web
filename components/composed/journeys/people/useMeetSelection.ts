"use client";

import { useCallback, useMemo, useState } from "react";

export interface MeetSelection {
  /** True when this person is selected. */
  has: (id: string) => boolean;
  /** Flip one person. */
  toggle: (id: string) => void;
  /** Select everyone currently shown. */
  selectAll: (ids: string[]) => void;
  /** Drop every selection. */
  clear: () => void;
  /** Ids in the selection that are still in the shown list. */
  ids: string[];
  /** Number in the selection that are still in the shown list. */
  count: number;
  /** True when every shown person is selected. */
  allShown: boolean;
  /** True when some, but not every, shown person is selected. */
  someShown: boolean;
}

/** Tracks which people are picked on the list. The selection is kept against
 * what is currently shown, so filters and paging drop ids that fall out. */
export function useMeetSelection(shownIds: string[]): MeetSelection {
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const shownSet = useMemo(() => new Set(shownIds), [shownIds]);

  const ids = useMemo(() => shownIds.filter((id) => picked.has(id)), [shownIds, picked]);
  const count = ids.length;
  const allShown = shownIds.length > 0 && count === shownIds.length;
  const someShown = count > 0 && !allShown;

  const toggle = useCallback((id: string) => {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const selectAll = useCallback(
    (nextIds: string[]) => {
      const everyShown = nextIds.every((id) => picked.has(id)) && nextIds.length > 0;
      setPicked((prev) => {
        const next = new Set(prev);
        if (everyShown) {
          for (const id of nextIds) next.delete(id);
        } else {
          for (const id of nextIds) next.add(id);
        }
        return next;
      });
    },
    [picked],
  );

  const clear = useCallback(() => setPicked(new Set()), []);

  const has = useCallback((id: string) => picked.has(id) && shownSet.has(id), [picked, shownSet]);

  return { has, toggle, selectAll, clear, ids, count, allShown, someShown };
}
