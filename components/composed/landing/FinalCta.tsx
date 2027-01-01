"use client";

import { useRef, useState, type FormEvent } from "react";

import { HERO_NOTE, LANDING, SEARCH, type LandingPipeline } from "@/lib/landing/landing-copy";
import { MAX_ANSWER } from "@/lib/onboarding/intake";

import { LandingIcon } from "./LandingIcon";
import { Reveal } from "./Reveal";
import type { StartSearch } from "./useStartSearch";

export function FinalCta({
  pipeline,
  onSearch,
}: {
  pipeline: LandingPipeline;
  onSearch: StartSearch;
}) {
  const box = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [empty, setEmpty] = useState(false);
  const { hero } = LANDING[pipeline];

  function change(next: string) {
    setText(next);
    setEmpty(false);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (onSearch(pipeline, text)) return;
    setEmpty(true);
    box.current?.focus();
  }

  return (
    <div className="lp-wrap">
      <Reveal className="lp-card lp-light grid gap-8 p-6 text-night sm:p-10 lg:grid-cols-2 lg:gap-12">
        <div>
          <h2 className="lp-h2">
            Start with <em>one sentence.</em>
          </h2>
          <p className="lp-lede mt-4">{hero.lede}</p>
          <form onSubmit={submit} className="mt-6 flex flex-col gap-2 sm:flex-row">
            <input
              ref={box}
              value={text}
              onChange={(event) => change(event.target.value)}
              aria-invalid={empty || undefined}
              aria-describedby={empty ? "lp-cta-empty" : undefined}
              aria-label={hero.placeholder}
              placeholder={hero.placeholder}
              maxLength={MAX_ANSWER}
              className="h-11 w-full min-w-0 text-ellipsis rounded-chip border border-line-control bg-paper px-4 text-sm sm:flex-1"
            />
            <button type="submit" className="lp-btn lp-btn-blue">
              {hero.cta}
              <LandingIcon n="arrow" className="lp-go" />
            </button>
          </form>
          {empty ? (
            <p id="lp-cta-empty" role="alert" className="mt-2 text-sm font-sans-medium text-error">
              {hero.empty}
            </p>
          ) : null}
          <p className="mt-3 text-xs text-ink-muted">{HERO_NOTE}</p>
        </div>
        <div className="border-t border-line pt-6 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
          <p className="lp-eyebrow">Or start from an example</p>
          <ul className="mt-2">
            {SEARCH[pipeline].samples.map((sample) => (
              <li key={sample} className="border-b border-line last:border-b-0">
                <button
                  type="button"
                  className="lp-sample"
                  onClick={() => {
                    change(sample);
                    box.current?.focus();
                  }}
                >
                  {sample}
                  <LandingIcon n="arrow" className="lp-go text-accent" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </div>
  );
}
