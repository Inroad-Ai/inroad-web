import type { ReactNode } from "react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Ic } from "@/components/ui/kit";
import { TextLink } from "@/components/ui/TextLink";
import { compareCompetitors, type ComparedCompetitor } from "@/lib/founder/compare";
import { customerHref, webLink } from "@/lib/founder/customers";
import type { FounderRun } from "@/lib/api-client/client";

/** Their site did not say what they do in a line we could read, so the founder can look. */
function TheirSite({ item }: { item: ComparedCompetitor }) {
  const site = webLink(item.website);
  return site ? (
    <TextLink href={site} external>
      See it on their website
    </TextLink>
  ) : (
    "Not on the pages we read"
  );
}

const QUESTIONS: { label: string; answer: (item: ComparedCompetitor) => ReactNode }[] = [
  { label: "What they do", answer: (item) => item.about || <TheirSite item={item} /> },
  {
    label: "Your companies that use them",
    answer: (item) =>
      item.theirs.length
        ? item.theirs.map((customer) => customer.name).join(", ")
        : "None of your companies is on their customer pages",
  },
  {
    label: "Who funds them",
    answer: (item) =>
      item.funders.length ? item.funders.join(", ") : "No investor is named on the pages we read",
  },
];

/** The competitors with the most of your companies, side by side. On a phone the cards slide. */
export function CompetitorCompare({ run }: { run: FounderRun }) {
  const items = compareCompetitors(run);
  if (items.length < 2) return null;
  const first = items[0];
  const start = first.theirs[0];
  return (
    <section aria-labelledby="compare-title" className="grid min-w-0 grid-cols-1 gap-3">
      <h2 id="compare-title" className="text-lg font-sans-semibold text-ink">
        Side by side
      </h2>
      <ul className="flex min-w-0 snap-x snap-mandatory gap-3 max-md:-mx-4 max-md:scroll-px-4 max-md:overflow-x-auto max-md:px-4 max-md:scrollbar-none md:grid md:grid-cols-3">
        {items.map((item, place) => (
          <li
            key={item.website}
            className={`min-w-0 snap-start rounded-card border bg-paper p-4 text-sm max-md:w-4/5 max-md:shrink-0 ${
              place === 0 && start ? "border-accent" : "border-line"
            }`}
          >
            <div className="mb-3 flex items-center gap-3">
              <CompanyLogo logoUrl={null} seed={item.name} size="sm" />
              <p className="min-w-0 flex-1 break-words font-sans-semibold text-ink">{item.name}</p>
              {place === 0 && start ? <Badge tone="teal">Start here</Badge> : null}
            </div>
            <dl className="grid gap-3">
              {QUESTIONS.map((question) => (
                <div key={question.label}>
                  <dt className="text-xs text-ink-muted">{question.label}</dt>
                  <dd className="mt-0.5 line-clamp-4 break-words text-ink">
                    {question.answer(item)}
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      {start ? (
        <div className="flex flex-wrap items-center gap-3 rounded-card border border-line bg-mist px-4 py-3 text-sm">
          <span className="text-accent">
            <Ic n="info" size="s" />
          </span>
          <p className="min-w-0 flex-1 text-ink">
            {first.theirs.length} of your companies {first.theirs.length === 1 ? "uses" : "use"}{" "}
            {first.name}. Start with them.
          </p>
          <Button href={customerHref(run.run_id, start.rank)} size="sm" className="max-sm:h-11">
            Open {start.name}
          </Button>
        </div>
      ) : null}
    </section>
  );
}
