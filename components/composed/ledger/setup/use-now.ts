"use client";

import { useEffect, useState } from "react";

/** The time now, renewed while `ticking`. Zero until the page runs in the browser. */
export function useNow(ticking: boolean, every = 100): number {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const read = () => setNow(Date.now());
    read();
    if (!ticking) return;
    const timer = window.setInterval(read, every);
    return () => window.clearInterval(timer);
  }, [ticking, every]);
  return now;
}
