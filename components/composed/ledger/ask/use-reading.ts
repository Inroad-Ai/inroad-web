"use client";

import { useEffect, useRef, useState } from "react";

const STEP_TIME = 750;

/** Shows the steps of an answer one after the other. Starts again when the page was left. */
export function useReading(reading: boolean, steps: number, onDone: () => void): number {
  const [step, setStep] = useState(0);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(() => {
    if (!reading) return;
    const quick = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(
      () => {
        if (step + 1 < steps && !quick) setStep(step + 1);
        else done.current();
      },
      quick ? 0 : STEP_TIME,
    );
    return () => window.clearTimeout(timer);
  }, [reading, step, steps]);
  return step;
}
