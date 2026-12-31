"use client";

import { useEffect, useState } from "react";

const TYPE_MS = 70;
const ERASE_MS = 35;
const HOLD_MS = 1600;

/** Types an example, waits, takes it back and types the next one. Still while the field is in
 * use, and for people who asked for less motion, who read the first example whole. */
export function useTypingHint(examples: readonly string[], active: boolean): string {
  const [text, setText] = useState(examples[0] ?? "");

  useEffect(() => {
    if (!active || examples.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setText(examples[0]);
      return;
    }
    let example = 0;
    let shown = examples[0].length;
    let erasing = true;
    let timer: number;
    const step = () => {
      const word = examples[example];
      shown += erasing ? -1 : 1;
      setText(word.slice(0, shown));
      if (erasing && shown === 0) {
        erasing = false;
        example = (example + 1) % examples.length;
      } else if (!erasing && shown === examples[example].length) {
        erasing = true;
        timer = window.setTimeout(step, HOLD_MS);
        return;
      }
      timer = window.setTimeout(step, erasing ? ERASE_MS : TYPE_MS);
    };
    timer = window.setTimeout(step, HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [examples, active]);

  return text;
}
