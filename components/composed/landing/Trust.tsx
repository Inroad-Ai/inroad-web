import { TRUST } from "@/lib/landing/landing-copy";
import { SECTION_IDS } from "@/lib/landing/sections";

import { LandingSection } from "./LandingSection";

export function Trust() {
  return (
    <LandingSection id={SECTION_IDS.trust} className="bg-surface-raised">
      <h2 className="font-display text-section text-ink">What you can trust</h2>
      <ul className="mt-10 grid gap-8 md:grid-cols-3">
        {TRUST.map((item) => (
          <li key={item.title}>
            <h3 className="font-sans-semibold text-ink">{item.title}</h3>
            <p className="mt-2 text-sm text-ink-muted">{item.body}</p>
          </li>
        ))}
      </ul>
    </LandingSection>
  );
}
