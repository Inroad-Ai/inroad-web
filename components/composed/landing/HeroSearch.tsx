"use client";

import { motion } from "framer-motion";
import { useState, type FormEvent } from "react";

import { Ic } from "@/components/ui/kit";
import { JOURNEY_ORDER, JOURNEYS } from "@/lib/journeys/suggest";
import { LANDING, SEARCH, type LandingPipeline } from "@/lib/landing/landing-copy";
import { MAX_ANSWER } from "@/lib/onboarding/intake";

import { useStill } from "./useStill";
import { useTypewriter } from "./useTypewriter";

/** The hero's search window: pick what you are after, say it, go. */
export function HeroSearch({
  pipeline,
  onPipelineChange,
  onSearch,
}: {
  pipeline: LandingPipeline;
  onPipelineChange: (next: LandingPipeline) => void;
  onSearch: (pipeline: LandingPipeline, text: string) => void;
}) {
  const still = useStill();
  const [text, setText] = useState("");
  const [leaving, setLeaving] = useState(false);
  const { hero } = LANDING[pipeline];
  const typed = useTypewriter(SEARCH[pipeline].samples, still);

  function submit(event: FormEvent) {
    event.preventDefault();
    setLeaving(true);
    onSearch(pipeline, text);
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <form onSubmit={submit} className="lp-search lp-light" aria-label="Start a search">
        <div className="flex items-center gap-1.5 border-b border-line px-4 py-2.5">
          <span className="lp-dot" />
          <span className="lp-dot" />
          <span className="lp-dot" />
          <span className="ml-auto font-mono text-2xs text-ink-faint">{hero.cta}</span>
        </div>
        <div className="border-b border-line">
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            aria-label={hero.placeholder}
            placeholder={text ? "" : typed || hero.placeholder}
            maxLength={MAX_ANSWER}
            autoComplete="off"
            className="lp-search-input"
          />
        </div>
        <div className="flex items-center gap-3 p-2.5">
          <fieldset className="min-w-0 flex-1">
            <legend className="sr-only">What are you looking for?</legend>
            <div className="lp-modes sm:w-fit">
              {JOURNEY_ORDER.map((id) => {
                const active = id === pipeline;
                return (
                  <label key={id} className="lp-mode" data-active={active}>
                    {active ? <motion.span layoutId="lp-mode" className="lp-mode-slider" /> : null}
                    <input
                      type="radio"
                      name="pipeline"
                      className="sr-only"
                      checked={active}
                      onChange={() => onPipelineChange(id as LandingPipeline)}
                    />
                    <span className="relative flex items-center gap-1.5">
                      <Ic n={SEARCH[id as LandingPipeline].icon} size="xs" />
                      {JOURNEYS[id].name}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          <button
            type="submit"
            className="lp-btn-blue lp-send"
            aria-label={hero.cta}
            disabled={leaving}
          >
            <Ic n={leaving ? "history" : "arrow"} />
          </button>
        </div>
      </form>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <span className="text-xs text-on-ink">Try</span>
        {SEARCH[pipeline].samples.map((sample) => (
          <button key={sample} type="button" className="lp-chip" onClick={() => setText(sample)}>
            {sample}
          </button>
        ))}
      </div>
    </div>
  );
}
