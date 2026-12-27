import { useEffect, useState } from "react";

/** Types each sample, holds it, erases it and moves on. `still` shows the first one whole. */
export function useTypewriter(samples: string[], still: boolean): string {
  const [shown, setShown] = useState("");

  useEffect(() => {
    if (still) return;
    let index = 0;
    let length = 0;
    let step = 1;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const sample = samples[index] ?? "";
      length += step;
      setShown(sample.slice(0, length));
      let wait = step > 0 ? 45 : 18;
      if (length >= sample.length) {
        step = -1;
        wait = 1800;
      } else if (length <= 0) {
        step = 1;
        index = (index + 1) % samples.length;
        wait = 300;
      }
      timer = setTimeout(tick, wait);
    };
    setShown("");
    timer = setTimeout(tick, 250);
    return () => clearTimeout(timer);
  }, [samples, still]);

  return still ? (samples[0] ?? "") : shown;
}
