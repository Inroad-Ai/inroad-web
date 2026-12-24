"use client";

import { useLayoutEffect, useRef, useState } from "react";

const WIDE = 900;

/** The line between a proof and the sentence that uses it. Redrawn whenever either one moves. */
export function JoinLine({ active, text }: { active: string; text: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const [ends, setEnds] = useState<[number, number, number, number] | null>(null);
  useLayoutEffect(() => {
    const frame = svg.current?.parentElement;
    if (!frame) return;
    const measure = () => {
      const from = frame.querySelector(".pf.on")?.getBoundingClientRect();
      const to = frame.querySelector(".mb .hi")?.getBoundingClientRect();
      if (!from || !to || window.innerWidth < WIDE) return setEnds(null);
      const box = frame.getBoundingClientRect();
      setEnds([
        from.right - box.left,
        from.top + from.height / 2 - box.top,
        to.left - box.left,
        to.top + to.height / 2 - box.top,
      ]);
    };
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(frame);
    for (const part of frame.querySelectorAll(".pfs, .mc, .mb")) watcher.observe(part);
    window.addEventListener("resize", measure);
    return () => {
      watcher.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [active, text]);
  const [x1, y1, x2, y2] = ends ?? [0, 0, 0, 0];
  const middle = (x1 + x2) / 2;
  return (
    <svg className="ln" aria-hidden="true" ref={svg}>
      {ends ? (
        <>
          <path d={`M${x1} ${y1}C${middle} ${y1} ${middle} ${y2} ${x2} ${y2}`} />
          <circle cx={x1} cy={y1} r="3.5" />
          <circle cx={x2} cy={y2} r="3.5" />
        </>
      ) : null}
    </svg>
  );
}
