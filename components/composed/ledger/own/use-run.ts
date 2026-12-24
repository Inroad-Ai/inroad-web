"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Walks through a list of steps, one after the other. `step` is -1 while nothing runs. */
export function useRun(steps: number, onDone: () => void, stepTime = 700) {
  const [step, setStep] = useState(-1);
  const finish = useRef(onDone);
  useEffect(() => {
    finish.current = onDone;
  });
  useEffect(() => {
    if (step < 0) return;
    const timer = window.setTimeout(() => {
      if (step + 1 < steps) {
        setStep(step + 1);
        return;
      }
      setStep(-1);
      finish.current();
    }, stepTime);
    return () => window.clearTimeout(timer);
  }, [step, steps, stepTime]);
  const start = useCallback(() => setStep(0), []);
  const stop = useCallback(() => setStep(-1), []);
  return { step, running: step >= 0, start, stop };
}
