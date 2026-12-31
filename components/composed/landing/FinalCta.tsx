"use client";

import { useRef, useState, type FormEvent } from "react";

import { Ic } from "@/components/ui/kit";
import { Logo } from "@/components/ui/Logo";
import { HERO_NOTE, LANDING, type LandingPipeline } from "@/lib/landing/landing-copy";
import { MAX_ANSWER } from "@/lib/onboarding/intake";

import { Reveal } from "./Reveal";
import type { StartSearch } from "./useStartSearch";

const COLUMNS = [
  ["building", "mail", "search", "users"],
  ["target", "send", "link", "bell"],
  ["briefcase", "compass", "pen", "kanban"],
];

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

  function submit(event: FormEvent) {
    event.preventDefault();
    if (onSearch(pipeline, text)) return;
    setEmpty(true);
    box.current?.focus();
  }

  return (
    <div className="lp-wrap">
      <Reveal className="lp-card grid items-center gap-8 p-6 text-night sm:p-12 lg:grid-cols-2">
        <div>
          <h2 className="lp-h2">
            Start with <em>one sentence.</em>
          </h2>
          <p className="mt-4 max-w-md text-base text-ink-muted">{hero.lede}</p>
          <form onSubmit={submit} className="mt-6 flex flex-col gap-2 sm:flex-row">
            <input
              ref={box}
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                setEmpty(false);
              }}
              aria-invalid={empty || undefined}
              aria-describedby={empty ? "lp-cta-empty" : undefined}
              aria-label={hero.placeholder}
              placeholder={hero.placeholder}
              maxLength={MAX_ANSWER}
              className="h-11 w-full min-w-0 shrink-0 rounded-full sm:flex-1 sm:shrink border border-line-control bg-paper px-5 text-sm"
            />
            <button type="submit" className="lp-btn lp-btn-blue">
              {hero.cta}
            </button>
          </form>
          {empty ? (
            <p id="lp-cta-empty" role="alert" className="mt-2 text-sm font-sans-medium text-error">
              {hero.empty}
            </p>
          ) : null}
          <p className="mt-3 text-xs text-ink-muted">{HERO_NOTE}</p>
        </div>
        <div aria-hidden="true" className="relative hidden lg:block">
          <div className="lp-columns grid grid-cols-3 justify-items-center">
            {COLUMNS.map((icons, column) => (
              <div
                key={column}
                className="lp-column"
                style={{
                  animationDirection: column === 1 ? "reverse" : "normal",
                  animationDuration: `${16 + column * 4}s`,
                }}
              >
                {/* Twice, so the loop has no seam. */}
                {[...icons, ...icons].map((icon, index) => (
                  <span
                    key={`${icon}-${index}`}
                    className="mb-6 grid h-16 w-16 place-items-center rounded-full bg-paper text-accent shadow-pop"
                  >
                    <Ic n={icon} size="l" />
                  </span>
                ))}
              </div>
            ))}
          </div>
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-card bg-paper p-4 shadow-pop">
            <Logo variant="mark" />
          </span>
        </div>
      </Reveal>
    </div>
  );
}
