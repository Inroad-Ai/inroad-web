import { Reveal } from "@/components/ui/Reveal";
import { JOURNEY_ORDER, JOURNEYS } from "@/lib/journeys/suggest";
import { SECTION_IDS } from "@/lib/landing/sections";

import { LandingSection } from "./LandingSection";

export function Journeys() {
  return (
    <LandingSection id={SECTION_IDS.journeys}>
      <h2 className="font-display text-section text-ink">Four ways to start</h2>
      <p className="mt-3 max-w-xl text-lg text-ink-muted">
        Write what you want in one sentence. We suggest the closest, and you can pick another.
      </p>
      <ul className="mt-10 divide-y divide-line border-y border-line">
        {JOURNEY_ORDER.map((id) => (
          <Reveal
            as="li"
            key={id}
            offset={10}
            className="grid gap-2 py-6 md:grid-cols-[14rem_1fr_16rem] md:gap-8"
          >
            <h3 className="font-display text-xl text-ink">{JOURNEYS[id].name}</h3>
            <p className="text-ink">{JOURNEYS[id].blurb}</p>
            <p className="text-sm text-ink-muted">
              <span className="text-ink-faint">You get: </span>
              {JOURNEYS[id].contains}
            </p>
          </Reveal>
        ))}
      </ul>
    </LandingSection>
  );
}
