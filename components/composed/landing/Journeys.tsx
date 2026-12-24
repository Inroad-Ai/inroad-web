import Link from "next/link";

import { landingPathHref } from "@/lib/journeys/landing-path";
import { JOURNEY_ORDER, JOURNEYS } from "@/lib/journeys/suggest";
import { SECTION_IDS } from "@/lib/landing/sections";

import { LandingSection } from "./LandingSection";

export function Journeys() {
  return (
    <LandingSection id={SECTION_IDS.journeys}>
      <h2 className="font-display text-section text-ink">Four ways to start</h2>
      <p className="mt-3 max-w-xl text-lg text-ink-muted">
        Pick the one that fits and we start there. You can change it later.
      </p>
      <ul className="mt-10 divide-y divide-line border-y border-line">
        {JOURNEY_ORDER.map((id) => (
          <li key={id}>
            <Link
              href={landingPathHref(id)}
              className="group grid gap-2 py-6 transition-colors duration-fast hover:bg-ink/5 lg:grid-cols-[14rem_1fr_16rem] lg:gap-8 lg:px-3"
            >
              <h3 className="font-display text-xl text-ink">{JOURNEYS[id].name}</h3>
              <p className="text-ink">{JOURNEYS[id].blurb}</p>
              <p className="text-sm text-ink-muted">
                <span className="text-ink-faint">You get: </span>
                {JOURNEYS[id].contains}
                <span className="mt-2 block font-sans-semibold text-ink underline decoration-ink/30 underline-offset-4 group-hover:decoration-ink">
                  Start as {JOURNEYS[id].name.toLowerCase()}
                </span>
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </LandingSection>
  );
}
