"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { workQueryFrom, workQueryText, type WorkQuery } from "@/lib/work/history";

const TYPING_MS = 300;

/** The search and filters of the history, kept in the address. The text box answers at once
 * and the address follows when the typing stops. */
export function useWorkQuery() {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const query = workQueryFrom(params);
  const [text, setText] = useState(query.q);

  const now = workQueryText(query);
  const set = useCallback(
    (patch: Partial<WorkQuery>) => {
      const next = workQueryText({ ...workQueryFrom(new URLSearchParams(now)), page: 1, ...patch });
      if (next !== now) router.replace(next ? `${path}?${next}` : path, { scroll: false });
    },
    [now, path, router],
  );

  useEffect(() => {
    if (text.trim() === query.q) return;
    const timer = setTimeout(() => set({ q: text }), TYPING_MS);
    return () => clearTimeout(timer);
  }, [text, query.q, set]);

  const clear = () => {
    setText("");
    set({ q: "", kind: "", outcome: "", from: "", to: "" });
  };
  return { query, text, setText, set, clear };
}
