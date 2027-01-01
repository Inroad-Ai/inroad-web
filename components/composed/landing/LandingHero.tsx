"use client";

import { AnimatePresence, motion } from "framer-motion";

import { LANDING_EASE } from "@/lib/landing-motion";
import { HERO, HERO_NOTE, LANDING, type LandingPipeline } from "@/lib/landing/landing-copy";

import { HeroSearch } from "./HeroSearch";
import { HeroWindow } from "./HeroWindow";
import type { StartSearch } from "./useStartSearch";

// Moves only, so the top is never blank while the page loads.
const rise = (delay: number) => ({
  initial: { y: 16 },
  animate: { y: 0 },
  transition: { duration: 0.6, delay, ease: LANDING_EASE },
});

export function LandingHero({
  pipeline,
  text,
  onPipelineChange,
  onTextChange,
  onSearch,
}: {
  pipeline: LandingPipeline;
  text: string;
  onPipelineChange: (next: LandingPipeline) => void;
  onTextChange: (next: string) => void;
  onSearch: StartSearch;
}) {
  return (
    <section className="lp-hero">
      <div className="lp-wrap text-center">
        <motion.p {...rise(0)} className="lp-kicker">
          <span>{HERO.badge}</span>
          <span aria-hidden="true" className="text-on-ink/50">
            /
          </span>
          <span>{HERO.badgeNote}</span>
        </motion.p>
        <motion.h1 {...rise(0.06)} className="lp-title mt-5">
          {HERO.titleTop}
          <br />
          <span className="text-on-ink/70">{HERO.titleBottom}</span>
        </motion.h1>
        <motion.div {...rise(0.12)} className="mx-auto mt-5 max-w-xl">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={pipeline}
              className="text-pretty text-base sm:text-lg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              {LANDING[pipeline].hero.lede}
            </motion.p>
          </AnimatePresence>
        </motion.div>
        <motion.div {...rise(0.18)} className="mt-8">
          <HeroSearch
            pipeline={pipeline}
            text={text}
            onPipelineChange={onPipelineChange}
            onTextChange={onTextChange}
            onSearch={onSearch}
          />
        </motion.div>
        <motion.p {...rise(0.24)} className="mx-auto mt-4 max-w-2xl text-xs text-on-ink">
          {HERO_NOTE}
        </motion.p>
        <motion.div {...rise(0.3)} className="mt-12">
          <HeroWindow pipeline={pipeline} />
        </motion.div>
        <p className="mt-4 text-xs text-ink-muted">Example with invented companies and people.</p>
      </div>
    </section>
  );
}
