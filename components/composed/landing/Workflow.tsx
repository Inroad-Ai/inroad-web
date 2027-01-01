"use client";

import { AnimatePresence, motion, useInView } from "framer-motion";
import { useRef, useState, type KeyboardEvent } from "react";

import { Ic } from "@/components/ui/kit";
import { JOURNEYS } from "@/lib/journeys/suggest";
import { STATS, STEPS, type LandingPipeline } from "@/lib/landing/landing-copy";
import { STEP_EXAMPLES } from "@/lib/landing/step-examples";

import { useStill } from "./useStill";

import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import { STEP_SCREENS } from "./StepScreens";

/** The five steps as tabs that advance on their own until someone picks one. The example
 * follows the goal picked at the top. */
export function Workflow({ pipeline }: { pipeline: LandingPipeline }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const still = useStill();
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [paused, setPaused] = useState(false);
  const playing = auto && inView && !still;
  const step = STEPS[active] ?? STEPS[0];
  const Screen = STEP_SCREENS[step.id];

  function pick(index: number) {
    setAuto(false);
    setActive(index);
  }

  function onKeyDown(event: KeyboardEvent) {
    const move = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!move) return;
    event.preventDefault();
    const next = (active + move + STEPS.length) % STEPS.length;
    pick(next);
    document.getElementById(`lp-tab-${STEPS[next]?.id}`)?.focus();
  }

  return (
    <section id="how" className="lp-section">
      <div className="lp-wrap">
        <SectionHeading eyebrow="How it works" title="From one sentence" quiet="to a real reply.">
          The same five steps whether you want a job, customers or a conversation.
        </SectionHeading>
        <div
          ref={ref}
          className="mt-12 grid items-start gap-6 lg:grid-cols-2"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div role="tablist" aria-label="Steps" aria-orientation="vertical" className="grid gap-1">
            {STEPS.map((item, index) => {
              const selected = index === active;
              return (
                <button
                  key={item.id}
                  id={`lp-tab-${item.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="lp-step-panel"
                  tabIndex={selected ? 0 : -1}
                  className="lp-step"
                  onClick={() => pick(index)}
                  onKeyDown={onKeyDown}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-md ${
                        selected ? "bg-accent text-on-ink" : "bg-accent-subtle text-accent"
                      }`}
                    >
                      <Ic n={item.icon} size="s" />
                    </span>
                    <span className="text-base font-sans-semibold">{item.title}</span>
                  </span>
                  <span className="mt-1 block pl-12 text-sm text-ink-muted">{item.body}</span>
                  {selected && playing ? (
                    <span
                      className="lp-step-progress"
                      style={{ animationPlayState: paused ? "paused" : "running" }}
                      onAnimationEnd={() => setActive((value) => (value + 1) % STEPS.length)}
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
          <div
            id="lp-step-panel"
            role="tabpanel"
            aria-labelledby={`lp-tab-${step.id}`}
            className="lp-window-frame bg-accent/10"
          >
            <div className="lp-window min-h-console">
              <div className="flex items-center gap-1.5 border-b border-line px-4 py-3">
                <span className="lp-dot" />
                <span className="lp-dot" />
                <span className="lp-dot" />
                <span className="ml-3 text-xs font-sans-semibold">{step.title}</span>
                <span className="lp-pill ml-auto">Example: {JOURNEYS[pipeline].name}</span>
              </div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${pipeline}-${step.id}`}
                  className="p-5"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  <Screen example={STEP_EXAMPLES[pipeline]} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {STATS.map((stat, index) => (
            <Reveal key={stat.label} delay={index * 0.08} className="lp-card p-6">
              <p className="text-4xl font-sans-semibold tracking-display text-accent">
                {stat.value}
              </p>
              <p className="mt-2 max-w-xs text-sm text-ink-muted">{stat.label}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
