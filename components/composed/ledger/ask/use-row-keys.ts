"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

/** Up and Down move through a list of results while the typing stays in the box. Enter opens. */
export function useRowKeys(count: number, open: (index: number) => void, reset: string) {
  const [at, setAt] = useState(0);
  const [was, setWas] = useState(reset);
  const list = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  if (was !== reset) {
    setWas(reset);
    setAt(0);
  }
  const active = Math.min(at, Math.max(0, count - 1));

  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    list.current?.querySelector("[aria-selected='true']")?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step && count) {
      event.preventDefault();
      moved.current = true;
      setAt((active + step + count) % count);
    } else if (event.key === "Enter" && event.target instanceof HTMLInputElement && count) {
      event.preventDefault();
      open(active);
    }
  };
  return { active, setActive: setAt, list, onKeyDown };
}
