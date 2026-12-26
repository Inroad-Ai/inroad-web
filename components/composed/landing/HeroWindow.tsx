"use client";

import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Ic } from "@/components/ui/kit";
import { LANDING, type LandingPipeline } from "@/lib/landing/landing-copy";

import { useStill } from "./useStill";

const SIDEBAR = [
  { icon: "home", label: "Today" },
  { icon: "building", label: "Companies", on: true },
  { icon: "users", label: "People" },
  { icon: "mail", label: "Messages" },
  { icon: "kanban", label: "Stages" },
  { icon: "plug", label: "Connections" },
];

const SCORES = [91, 84, 78];

/** A tilted example of the workspace that flattens as the page scrolls. */
export function HeroWindow({ pipeline }: { pipeline: LandingPipeline }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useStill();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.2"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [still ? 0 : 16, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [still ? 1 : 0.94, 1]);
  const { example, proof } = LANDING[pipeline];

  return (
    <div ref={ref} className="relative mx-auto max-w-5xl" style={{ perspective: 1400 }}>
      <motion.div className="lp-window-frame" style={{ rotateX, scale }}>
        <div className="lp-window">
          <div className="flex items-center gap-1.5 border-b border-line px-4 py-3">
            <span className="lp-dot" />
            <span className="lp-dot" />
            <span className="lp-dot" />
            <span className="ml-3 text-xs text-ink-muted">Workspace</span>
            <span className="text-xs text-ink-faint">/</span>
            <span className="text-xs font-sans-semibold">Companies</span>
            <span className="lp-pill ml-auto">Example</span>
          </div>
          <div className="flex">
            <ul
              aria-hidden="true"
              className="hidden w-44 border-r border-line bg-side p-3 md:block"
            >
              {SIDEBAR.map((item) => (
                <li
                  key={item.label}
                  className={`flex items-center gap-2 rounded-sm px-2.5 py-2 text-xs ${
                    item.on ? "bg-accent-subtle font-sans-semibold text-accent" : "text-ink-muted"
                  }`}
                >
                  <Ic n={item.icon} size="xs" />
                  {item.label}
                </li>
              ))}
            </ul>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={pipeline}
                className="grid min-w-0 flex-1 gap-4 p-4 sm:p-5 lg:grid-cols-2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <div className="min-w-0">
                  <p className="text-xs text-ink-muted">You asked for</p>
                  <p className="mt-1 text-sm font-sans-medium">{example.request}</p>
                  <ul className="mt-3 grid gap-2">
                    {example.rows.map((row, index) => (
                      <motion.li
                        key={row.name}
                        className="lp-row"
                        initial={{ opacity: 0, x: -14 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.15 + index * 0.12 }}
                      >
                        <CompanyLogo logoUrl={null} seed={row.name} size="sm" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-sans-semibold">
                            {row.name}
                          </span>
                          <span className="block text-xs text-ink-muted">{row.detail}</span>
                        </span>
                        <span
                          className="lp-score"
                          style={{ "--value": SCORES[index] } as React.CSSProperties}
                        >
                          <span>{SCORES[index]}</span>
                        </span>
                      </motion.li>
                    ))}
                  </ul>
                </div>
                <div className="flex min-w-0 flex-col rounded-card bg-mist p-4">
                  <p className="text-xs font-sans-semibold text-ink-muted">{example.draftLabel}</p>
                  <p className="mt-1 text-xs text-ink-muted">
                    To {proof.to}, {proof.role}
                  </p>
                  <p className="mt-3 rounded-md bg-paper p-3 text-sm shadow-card">
                    {example.draft}
                  </p>
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-success">
                    <Ic n="check" size="xs" />
                    Built from facts on their public pages
                  </p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-2 text-xs font-sans-semibold text-on-ink">
                      <Ic n="send" size="xs" />
                      Send from Gmail
                    </span>
                    <span className="rounded-full px-3.5 py-2 text-xs font-sans-semibold shadow-card">
                      Edit
                    </span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
      <div aria-hidden="true" className="lp-float absolute -left-6 top-24 hidden xl:block">
        <div className="lp-card flex items-center gap-3 p-3 pr-5 text-night">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-accent-subtle text-accent">
            <Ic n="pen" size="s" />
          </span>
          <span>
            <span className="block text-sm font-sans-semibold">Draft ready</span>
            <span className="block text-xs text-ink-muted">Waiting for your yes</span>
          </span>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="lp-float absolute -right-16 bottom-8 hidden xl:block"
        style={{ animationDelay: "-3s" }}
      >
        <div className="lp-card flex items-center gap-3 p-3 pr-5 text-night">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-success-subtle text-success">
            <Ic n="mail" size="s" />
          </span>
          <span>
            <span className="block text-sm font-sans-semibold">Reply from {proof.to}</span>
            <span className="block text-xs text-ink-muted">Follow-ups stopped</span>
          </span>
        </div>
      </div>
    </div>
  );
}
