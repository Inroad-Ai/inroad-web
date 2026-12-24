"use client";

import { useEffect, useState } from "react";

const WORD_MS = 130;

/** Shows a sentence word by word, the way live speech appears. */
export function useTypedWords(sentence: string, on: boolean): string {
  const words = sentence.split(" ");
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!on) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const now = window.setTimeout(() => setShown(Infinity), 0);
      return () => window.clearTimeout(now);
    }
    const timer = window.setInterval(() => setShown((count) => count + 1), WORD_MS);
    return () => window.clearInterval(timer);
  }, [on]);
  return on ? words.slice(0, shown).join(" ") : "";
}
