import { HOW_STEPS, TIME_PROMISE } from "@/lib/landing/landing-copy";
import { SECTION_IDS } from "@/lib/landing/sections";

import { LandingSection } from "./LandingSection";

export function HowItWorks() {
  return (
    <LandingSection id={SECTION_IDS.how}>
      <h2 className="font-display text-section text-ink">How it works</h2>
      <p className="mt-3 max-w-xl text-lg text-ink-muted">
        {TIME_PROMISE} from sign-up to your first results.
      </p>
      <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {HOW_STEPS.map((step, i) => (
          <li key={step.title}>
            <span className="font-mono text-sm text-amber-ink">{i + 1}</span>
            <h3 className="mt-2 font-sans-semibold text-ink">{step.title}</h3>
            <p className="mt-2 text-sm text-ink-muted">{step.body}</p>
          </li>
        ))}
      </ol>
    </LandingSection>
  );
}
