"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";

import { Ic } from "@/components/ui/kit";
import { landingPathHref } from "@/lib/journeys/landing-path";
import { JOURNEY_ORDER, JOURNEYS } from "@/lib/journeys/suggest";
import { LANDING, SEARCH, type LandingPipeline } from "@/lib/landing/landing-copy";

import { SectionHeading } from "./SectionHeading";

/** The four pipelines, each with what we found and the message it leads to. */
export function Journeys({
  pipeline,
  onPipelineChange,
}: {
  pipeline: LandingPipeline;
  onPipelineChange: (next: LandingPipeline) => void;
}) {
  const { proof, tagline, chips, hero } = LANDING[pipeline];

  return (
    <section id="who" className="lp-section bg-paper">
      <div className="lp-wrap">
        <SectionHeading eyebrow="Who it is for" title="One place," quiet="four ways in.">
          Pick what you are after. Each one keeps its own companies, people and drafts.
        </SectionHeading>
        <div className="mt-10 flex flex-wrap justify-center gap-2">
          {JOURNEY_ORDER.map((id) => {
            const active = id === pipeline;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => onPipelineChange(id as LandingPipeline)}
                className={`lp-btn ${active ? "lp-btn-blue" : "bg-mist text-ink-muted hover:text-night"}`}
              >
                <Ic n={SEARCH[id as LandingPipeline].icon} size="s" />
                {JOURNEYS[id].name}
              </button>
            );
          })}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={pipeline}
            className="mt-8 grid gap-4 rounded-card bg-mist p-3 sm:p-5 lg:grid-cols-2"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.22 }}
          >
            <div className="flex flex-col p-2">
              <h3 className="text-2xl font-sans-semibold">{tagline}</h3>
              <p className="mt-2 text-sm text-ink-muted">{JOURNEYS[pipeline].blurb}</p>
              <p className="mt-4 flex flex-wrap gap-1.5">
                {chips.map((chip, index) => (
                  <span key={chip} className="lp-pill">
                    {chip}
                    {index < chips.length - 1 ? <Ic n="chev" size="xs" /> : null}
                  </span>
                ))}
              </p>
              <p className="mt-6 text-xs font-sans-semibold text-ink-muted">We found this</p>
              <div className="mt-2 grid gap-2">
                {proof.cards.map((card) => (
                  <div key={card.title} className="lp-card p-4">
                    <p className="text-sm font-sans-semibold">{card.title}</p>
                    <p className="mt-1 text-sm">&quot;{card.quote}&quot;</p>
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-muted">
                      <Ic n="link" size="xs" />
                      {card.source}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <div className="lp-window flex flex-col p-5">
              <p className="border-b border-line pb-3 text-sm text-ink-muted">
                To <b className="font-sans-semibold text-night">{proof.to}</b> {proof.role}
              </p>
              <div className="grid gap-3 py-4 text-sm">
                {proof.lines.map((line, index) => (
                  <motion.p
                    key={line}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + index * 0.2 }}
                  >
                    {line}
                  </motion.p>
                ))}
              </div>
              <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-line pt-4">
                <Link href={landingPathHref(pipeline)} className="lp-btn lp-btn-blue">
                  {hero.cta}
                  <Ic n="arrow" size="s" />
                </Link>
                <span className="text-xs text-ink-muted">You press send</span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
        <p className="mt-3 text-center text-xs text-ink-muted">
          Example with invented companies and people.
        </p>
      </div>
    </section>
  );
}
