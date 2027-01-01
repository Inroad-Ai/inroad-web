"use client";

import { motion } from "framer-motion";
import { useRef, useState, type FormEvent } from "react";

import { JOURNEY_ORDER, JOURNEYS } from "@/lib/journeys/suggest";
import { LANDING, SEARCH, type LandingPipeline } from "@/lib/landing/landing-copy";
import { MAX_ANSWER } from "@/lib/onboarding/intake";

import { LandingIcon } from "./LandingIcon";
import type { StartSearch } from "./useStartSearch";

/** The hero's search box: pick what you are after, say it, go. */
export function HeroSearch({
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
  const box = useRef<HTMLInputElement>(null);
  const [empty, setEmpty] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const { hero } = LANDING[pipeline];

  function change(next: string) {
    setEmpty(false);
    onTextChange(next);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (onSearch(pipeline, text)) {
      setLeaving(true);
      return;
    }
    setEmpty(true);
    box.current?.focus();
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <form onSubmit={submit} className="lp-search lp-light" aria-label="Start a search">
        <fieldset>
          <legend className="sr-only">What are you looking for?</legend>
          <div className="lp-tabs">
            {JOURNEY_ORDER.map((id) => {
              const active = id === pipeline;
              return (
                <label key={id} className="lp-tab" data-active={active}>
                  <input
                    type="radio"
                    name="pipeline"
                    className="sr-only"
                    checked={active}
                    onChange={() => {
                      setEmpty(false);
                      onPipelineChange(id as LandingPipeline);
                    }}
                  />
                  <LandingIcon n={SEARCH[id as LandingPipeline].icon} />
                  {JOURNEYS[id].name}
                  {active ? <motion.span layoutId="lp-search-tab" className="lp-tab-line" /> : null}
                </label>
              );
            })}
          </div>
        </fieldset>
        <div className="lp-search-row">
          <input
            ref={box}
            value={text}
            onChange={(event) => change(event.target.value)}
            aria-invalid={empty || undefined}
            aria-describedby={empty ? "lp-search-empty" : undefined}
            aria-label={hero.placeholder}
            placeholder={hero.placeholder}
            maxLength={MAX_ANSWER}
            autoComplete="off"
            className="lp-search-input"
          />
          <button type="submit" className="lp-btn lp-btn-blue" disabled={leaving}>
            {hero.cta}
            <LandingIcon n="arrow" className="lp-go" />
          </button>
        </div>
        {empty ? (
          <p
            id="lp-search-empty"
            role="alert"
            className="px-5 pb-4 text-left text-sm font-sans-medium text-error"
          >
            {hero.empty}
          </p>
        ) : null}
      </form>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <span className="text-xs text-on-ink">Try</span>
        {SEARCH[pipeline].samples.map((sample) => (
          <button key={sample} type="button" className="lp-chip" onClick={() => change(sample)}>
            {sample}
          </button>
        ))}
      </div>
    </div>
  );
}
