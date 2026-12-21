"use client";

import { motion } from "framer-motion";

import { Button } from "@/components/ui/Button";
import { LANDING_EASE, useLandingMotion } from "@/lib/landing-motion";
import { HERO } from "@/lib/landing/landing-copy";
import { SECTION_IDS } from "@/lib/landing/sections";

import { ProductView } from "./ProductView";

export function Hero() {
  const reduceMotion = useLandingMotion();
  const rise = (order: number) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, ease: LANDING_EASE, delay: 0.08 * order },
        };

  return (
    <section id={SECTION_IDS.top} className="px-4 pb-16 pt-14 text-center sm:px-8 sm:pt-20">
      <motion.h1
        {...rise(0)}
        className="mx-auto max-w-3xl text-balance font-display text-hero text-ink"
      >
        {HERO.title}
      </motion.h1>
      <motion.p {...rise(1)} className="mx-auto mt-5 max-w-xl text-lg text-ink-muted">
        {HERO.lede}
      </motion.p>
      <motion.div {...rise(2)} className="mt-8 flex flex-wrap justify-center gap-3">
        <Button href="/signup" size="lg">
          Start free
        </Button>
        <Button href="/login" variant="quiet" size="lg">
          Sign in
        </Button>
      </motion.div>
      <motion.div {...rise(3)} className="mt-14">
        <ProductView />
      </motion.div>
    </section>
  );
}
