import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import { Ic } from "@/components/ui/kit";
import { JOURNEY_CONFIG } from "@/lib/journeys/config";
import { landingPathHref } from "@/lib/journeys/landing-path";
import { JOURNEY_ORDER, JOURNEYS } from "@/lib/journeys/suggest";
import { LANDING, type LandingPipeline } from "@/lib/landing/landing-copy";

export function FourWays({ active }: { active: LandingPipeline }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-8">
      <h2 className="text-center text-3xl font-sans-bold tracking-tight text-ink">
        One place, four ways in
      </h2>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {JOURNEY_ORDER.map((id) => {
          const copy = LANDING[id as LandingPipeline];
          return (
            <Link
              key={id}
              href={landingPathHref(id)}
              className={`rounded-card border bg-paper p-5 ${id === active ? "border-accent shadow-pop" : "border-line hover:border-accent-line"}`}
            >
              <span className="grid h-10 w-10 place-items-center rounded-sm bg-accent-subtle text-accent">
                <Ic n={JOURNEY_CONFIG[id].icon} />
              </span>
              <p className="mt-4 font-sans-semibold text-ink">{JOURNEYS[id].name}</p>
              <p className="mt-1 text-sm text-ink-muted">{copy.tagline}</p>
              <p className="mt-4 flex flex-wrap gap-1.5">
                {copy.chips.map((chip) => (
                  <Badge key={chip} tone="neutral">
                    {chip}
                  </Badge>
                ))}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
