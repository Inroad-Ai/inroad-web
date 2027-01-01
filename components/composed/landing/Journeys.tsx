"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";

import { landingPathHref } from "@/lib/journeys/landing-path";
import { JOURNEY_ORDER, JOURNEYS } from "@/lib/journeys/suggest";
import { LANDING, SEARCH, type LandingPipeline } from "@/lib/landing/landing-copy";

import { LandingIcon } from "./LandingIcon";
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
    <section id="who" className="lp-section">
      <div className="lp-wrap">
        <SectionHeading index="04" eyebrow="Who it is for" title="One place," quiet="four ways in.">
          Pick what you are after. Each one keeps its own companies, people and drafts.
        </SectionHeading>
        <div className="lp-card lp-body overflow-hidden">
          <div className="lp-tabs">
            {JOURNEY_ORDER.map((id) => {
              const active = id === pipeline;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  data-active={active}
                  onClick={() => onPipelineChange(id as LandingPipeline)}
                  className="lp-tab"
                >
                  <LandingIcon n={SEARCH[id as LandingPipeline].icon} />
                  {JOURNEYS[id].name}
                  {active ? <motion.span layoutId="lp-goal-tab" className="lp-tab-line" /> : null}
                </button>
              );
            })}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={pipeline}
              className="grid lg:grid-cols-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              <div className="flex flex-col p-5 sm:p-8">
                <h3 className="text-2xl font-sans-semibold tracking-heading">{tagline}</h3>
                <p className="mt-2 text-sm text-ink-muted">{JOURNEYS[pipeline].blurb}</p>
                <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-ink-muted">
                  {chips.map((chip, index) => (
                    <span key={chip} className="inline-flex items-center gap-2">
                      {chip}
                      {index < chips.length - 1 ? (
                        <LandingIcon n="chev" size="xs" className="text-accent" />
                      ) : null}
                    </span>
                  ))}
                </p>
                <p className="lp-eyebrow mt-8">We found this</p>
                <div className="mt-3">
                  {proof.cards.map((card) => (
                    <div key={card.title} className="border-t border-line py-4">
                      <p className="text-sm font-sans-semibold">{card.title}</p>
                      <p className="mt-1 text-sm">&quot;{card.quote}&quot;</p>
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-muted">
                        <LandingIcon n="link" size="xs" />
                        {card.source}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex flex-col border-t border-line bg-mist p-5 sm:p-8 lg:border-l lg:border-t-0">
                <p className="border-b border-line pb-3 text-sm text-ink-muted">
                  To <b className="font-sans-semibold text-night">{proof.to}</b> {proof.role}
                </p>
                <div className="grid gap-3 py-5 text-sm">
                  {proof.lines.map((line, index) => (
                    <motion.p
                      key={line}
                      initial={{ x: 8 }}
                      animate={{ x: 0 }}
                      transition={{ delay: 0.1 + index * 0.12 }}
                    >
                      {line}
                    </motion.p>
                  ))}
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-line pt-5">
                  <Link href={landingPathHref(pipeline)} className="lp-btn lp-btn-blue">
                    {hero.cta}
                    <LandingIcon n="arrow" className="lp-go" />
                  </Link>
                  <span className="text-xs text-ink-muted">You press send</span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
        <p className="mt-3 text-center text-xs text-ink-muted">
          Example with invented companies and people.
        </p>
      </div>
    </section>
  );
}
