"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import type { ListView } from "@/components/ui/ListTools";
import { workQueryFrom, workQueryText, type WorkQuery } from "@/lib/work/history";

const TYPING_MS = 300;

/** The address as it is this moment. `useSearchParams` follows a little later, so two quick
 * changes would lose the first one. */
const address = () => new URLSearchParams(window.location.search);
const viewIn = (params: { get: (key: string) => string | null }): ListView =>
  params.get("view") === "table" ? "table" : "list";

/** The search, filters and view of the history, kept in the address. The text box answers at
 * once and the address follows when the typing stops. */
export function useWorkQuery() {
  const params = useSearchParams();
  const query = workQueryFrom(params);
  const [text, setText] = useState(query.q);
  const written = useRef(query.q);

  const write = useCallback((query: WorkQuery, view: ListView) => {
    const next = new URLSearchParams(workQueryText(query));
    if (view === "table") next.set("view", view);
    written.current = query.q.trim();
    const search = next.toString();
    const path = window.location.pathname;
    window.history.replaceState(null, "", search ? `${path}?${search}` : path);
  }, []);
  const set = useCallback(
    (patch: Partial<WorkQuery>) => {
      const now = address();
      write({ ...workQueryFrom(now), page: 1, ...patch }, viewIn(now));
    },
    [write],
  );
  const setView = (view: ListView) => write(workQueryFrom(address()), view);

  useEffect(() => {
    if (text.trim() === written.current) return;
    const timer = setTimeout(() => set({ q: text }), TYPING_MS);
    return () => clearTimeout(timer);
  }, [text, set]);

  // The menu or the back button changed the address, so the text box follows it.
  useEffect(() => {
    const { q } = workQueryFrom(address());
    if (q === written.current) return;
    written.current = q;
    setText(q);
  }, [params]);

  const clear = () => {
    setText("");
    set({ q: "", kind: "", outcome: "", from: "", to: "" });
  };
  return { query, text, setText, set, clear, view: viewIn(params), setView };
}
