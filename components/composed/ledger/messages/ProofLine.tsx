"use client";

import { useEffect, useState } from "react";
import type { RefObject } from "react";

const DOT = 3.5;
const NARROW = 900;

interface Ends {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function measure(box: HTMLElement, proofId: string): Ends | null {
  if (!proofId || window.innerWidth < NARROW) return null;
  const card = box.querySelector(`[data-pf="${CSS.escape(proofId)}"]`)?.getBoundingClientRect();
  const line = box.querySelector(`[data-ln="${CSS.escape(proofId)}"]`)?.getBoundingClientRect();
  if (!card || !line) return null;
  const from = box.getBoundingClientRect();
  return {
    x1: card.right - from.left,
    y1: card.top + card.height / 2 - from.top,
    x2: line.left - from.left,
    y2: line.top + line.height / 2 - from.top,
  };
}

interface ProofLineProps {
  /** The grid that holds the proof cards and the message. */
  box: RefObject<HTMLElement | null>;
  proofId: string;
  /** Anything that changes the text, so the line follows it. */
  watch: unknown;
}

/** Joins a proof to the sentence it stands behind. */
export function ProofLine({ box, proofId, watch }: ProofLineProps) {
  const [ends, setEnds] = useState<Ends | null>(null);

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const draw = () => setEnds(measure(element, proofId));
    const frame = window.requestAnimationFrame(draw);
    const watcher = new ResizeObserver(draw);
    watcher.observe(element);
    return () => {
      window.cancelAnimationFrame(frame);
      watcher.disconnect();
    };
  }, [box, proofId, watch]);

  if (!ends) return null;
  const { x1, y1, x2, y2 } = ends;
  const middle = (x1 + x2) / 2;
  return (
    <svg className="ln" aria-hidden="true">
      <path d={`M${x1} ${y1}C${middle} ${y1} ${middle} ${y2} ${x2} ${y2}`} />
      <circle cx={x1} cy={y1} r={DOT} />
      <circle cx={x2} cy={y2} r={DOT} />
    </svg>
  );
}
