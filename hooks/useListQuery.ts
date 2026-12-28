"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

/** What narrows a list, kept in the address so going back or reloading keeps it. The text
 * box has its own copy, because the address follows a moment later. */
export function useListQuery() {
  const params = useSearchParams();
  const [text, setTextNow] = useState(params.get("q") ?? "");

  const set = (patch: Record<string, string>) => {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const query = next.toString();
    window.history.replaceState(
      null,
      "",
      query ? `${window.location.pathname}?${query}` : window.location.pathname,
    );
  };
  const setText = (value: string) => {
    setTextNow(value);
    set({ q: value.trim() });
  };
  return { params, text, set, setText };
}
