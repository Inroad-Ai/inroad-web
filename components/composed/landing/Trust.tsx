import { Reveal } from "@/components/ui/Reveal";
import { TRUST } from "@/lib/landing/landing-copy";
import { SECTION_IDS } from "@/lib/landing/sections";

import { LandingSection } from "./LandingSection";

export function Trust() {
  return (
    <LandingSection id={SECTION_IDS.trust} className="bg-surface-raised">
      <h2 className="font-display text-section text-ink">What you can trust</h2>
      <ul className="mt-10 grid gap-8 md:grid-cols-3">
        {TRUST.map((item, i) => (
          <Reveal as="li" key={item.title} offset={10} delay={i * 0.06}>
            <h3 className="font-sans-semibold text-ink">{item.title}</h3>
            <p className="mt-2 text-sm text-ink-muted">{item.body}</p>
          </Reveal>
        ))}
      </ul>
    </LandingSection>
  );
}
