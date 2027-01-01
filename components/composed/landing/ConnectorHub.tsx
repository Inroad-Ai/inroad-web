"use client";

import { AnimatePresence, motion, useInView } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";

import { Logo } from "@/components/ui/Logo";
import { CONNECTORS, OWN_AI } from "@/lib/landing/landing-copy";

import { LandingIcon } from "./LandingIcon";
import { useStill } from "./useStill";

/** Node positions in percent of the hub: the four accounts, then the person's own AI account. */
const SPOTS = [
  [22, 20],
  [78, 20],
  [15, 52],
  [85, 52],
  [50, 80],
] as const;

export const HUB_NODES = [
  ...CONNECTORS.map((entry) => ({ name: entry.name, logo: entry.logo, event: entry.event })),
  { name: OWN_AI.name, logo: "", event: OWN_AI.event },
];

/** The workspace in the middle, with each account lighting up in turn. */
export function ConnectorHub({
  active,
  onActiveChange,
  paused,
}: {
  active: number;
  onActiveChange: (next: number) => void;
  paused: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const still = useStill();
  const node = HUB_NODES[active] ?? HUB_NODES[0];

  useEffect(() => {
    if (!inView || still || paused) return;
    const timer = setTimeout(() => onActiveChange((active + 1) % HUB_NODES.length), 2200);
    return () => clearTimeout(timer);
  }, [active, inView, still, paused, onActiveChange]);

  return (
    <div ref={ref} className="lp-hub">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {SPOTS.map(([x, y], index) => (
          <line key={`${x}-${y}`} x1={x} y1={y} x2="50" y2="50" data-active={index === active} />
        ))}
      </svg>
      {SPOTS.map(([x, y], index) => (
        <span
          key={`${x}-${y}`}
          aria-hidden="true"
          className="lp-packet"
          data-active={index === active}
          style={{ "--x": `${x}%`, "--y": `${y}%` } as CSSProperties}
        />
      ))}
      <span className="lp-node left-1/2 top-1/2 rounded-chip border border-line-strong bg-paper p-3">
        <Logo />
      </span>
      {HUB_NODES.map((item, index) => (
        <button
          key={item.name}
          type="button"
          aria-pressed={index === active}
          onClick={() => onActiveChange(index)}
          className="lp-node lp-tag"
          style={{ left: `${SPOTS[index]?.[0]}%`, top: `${SPOTS[index]?.[1]}%` }}
        >
          {item.logo ? (
            <Image
              src={item.logo}
              alt=""
              width={20}
              height={20}
              className="h-5 w-5 object-contain"
              unoptimized
            />
          ) : (
            <LandingIcon n="key" className="text-accent" />
          )}
          {item.name}
        </button>
      ))}
      <div className="absolute inset-x-0 bottom-3 flex justify-center">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={node?.name}
            className="flex items-center gap-2 rounded-chip border border-line-strong bg-paper px-3 py-2 text-sm text-night"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <LandingIcon n="check" className="text-accent" />
            <span className="font-sans-semibold">{node?.name}</span>
            {node?.event}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
