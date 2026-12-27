"use client";

import { AnimatePresence, motion, useInView } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";

import { Ic } from "@/components/ui/kit";
import { Logo } from "@/components/ui/Logo";
import { CONNECTORS, MODEL_EVENT, MODEL_PROVIDERS } from "@/lib/landing/landing-copy";

import { useStill } from "./useStill";

/** Node positions in percent of the hub: the four accounts, then the model providers. */
const SPOTS = [
  [22, 20],
  [78, 20],
  [15, 52],
  [85, 52],
  [29, 74],
  [43, 82],
  [57, 82],
  [71, 74],
] as const;

export const HUB_NODES = [
  ...CONNECTORS.map((entry) => ({ name: entry.name, logo: entry.logo, event: entry.event })),
  ...MODEL_PROVIDERS.map((name) => ({ name, logo: "", event: MODEL_EVENT })),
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
      <span className="lp-sweep" />
      <span className="lp-ring lp-orbit h-48 w-48" />
      <span
        className="lp-ring lp-orbit h-80 w-80"
        style={{ animationDuration: "26s", animationDirection: "reverse" }}
      />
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
          style={
            {
              "--x": `${x}%`,
              "--y": `${y}%`,
              animationDelay: index === active ? "0s" : `${index * 0.35}s`,
            } as CSSProperties
          }
        />
      ))}
      <span className="lp-wave" />
      <span className="lp-wave" style={{ animationDelay: "1.4s" }} />
      <span className="lp-node left-1/2 top-1/2 rounded-card bg-paper p-3 shadow-pop">
        <Logo />
      </span>
      {HUB_NODES.map((item, index) => (
        <button
          key={item.name}
          type="button"
          aria-pressed={index === active}
          onClick={() => onActiveChange(index)}
          className="lp-node lp-pill text-sm"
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
            <span className="text-accent">
              <Ic n="key" size="xs" />
            </span>
          )}
          {item.name}
        </button>
      ))}
      <div className="absolute inset-x-0 bottom-3 flex justify-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={node?.name}
            className="flex items-center gap-2 rounded-full bg-paper py-2 pl-2 pr-4 text-sm text-night shadow-pop ring-1 ring-accent-line"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            <span className="grid h-6 w-6 place-items-center rounded-full bg-accent text-on-ink">
              <Ic n="check" size="xs" />
            </span>
            <span className="font-sans-semibold">{node?.name}</span>
            {node?.event}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
