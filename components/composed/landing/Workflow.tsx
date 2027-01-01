"use client";

import { AnimatePresence, motion, useInView } from "framer-motion";
import { useRef, useState, type KeyboardEvent } from "react";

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
        <SectionHeading
          index="01"
          eyebrow="How it works"
          title="From one sentence"
          quiet="to a real reply."
        >
          The same five steps whether you want a job, customers or a conversation.
        </SectionHeading>
        <div
          ref={ref}
          className="lp-body grid items-start gap-x-10 gap-y-5 lg:grid-cols-2"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div role="tablist" aria-label="Steps" className="lp-steps">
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
                  <span className="lp-step-no" aria-hidden="true">
                    0{index + 1}
                  </span>
                  <span className="sr-only lg:not-sr-only">
                    <span className="block text-base font-sans-semibold text-night">
                      {item.title}
                    </span>
                    <span className="mt-1 hidden text-sm text-ink-muted lg:block">{item.body}</span>
                  </span>
                  {selected ? (
                    <span
                      className={`lp-step-progress ${playing ? "" : "lp-step-progress-full"}`}
                      style={{ animationPlayState: paused ? "paused" : "running" }}
                      onAnimationEnd={() => setActive((value) => (value + 1) % STEPS.length)}
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
          <div id="lp-step-panel" role="tabpanel" aria-labelledby={`lp-tab-${step.id}`}>
            <div className="lp-step-note mb-5 lg:hidden">
              <p className="text-lg font-sans-semibold">{step.title}</p>
              <p className="mt-1 text-sm text-ink-muted">{step.body}</p>
            </div>
            <div className="lp-window">
              <div className="lp-window-bar">
                <span className="font-mono text-accent">0{active + 1}</span>
                <span className="font-sans-semibold">{step.title}</span>
                <span className="lp-tag ml-auto">Example: {JOURNEYS[pipeline].name}</span>
              </div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${pipeline}-${step.id}`}
                  className="lp-step-screen p-4 sm:p-5"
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
        <Reveal className="lp-stats lp-body">
          {STATS.map((stat) => (
            <div key={stat.label} className="lp-stat">
              <p className="lp-stat-value">{stat.value}</p>
              <p className="mt-3 max-w-xs text-sm text-ink-muted">{stat.label}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
