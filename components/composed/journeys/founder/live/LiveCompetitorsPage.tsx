"use client";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { ComingSoon } from "@/components/composed/workspace/ComingSoon";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";

import { OutLink } from "./OutLink";
import { SearchGate } from "./SearchGate";

const SOON = [
  { name: "Compare prices and features", line: "You and them side by side, with sources." },
  { name: "Change alerts", line: "Know when a competitor changes its price or product." },
  { name: "Add a competitor", line: "Name one we missed, and we read it too." },
];

export function LiveCompetitorsPage() {
  return (
    <SearchGate title="Competitors">
      {({ run }) => {
        const competitors = run.competitors ?? [];
        return (
          <div>
            <PageTitle
              title="Competitors"
              sub={`Found on the web for ${run.product.name}.`}
              actions={
                <Button href="/companies" size="sm" variant="quiet">
                  Customers
                </Button>
              }
            />
            <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
              {competitors.length > 0 ? (
                <ul className="h-fit divide-y divide-line rounded-md border border-line">
                  {competitors.map((competitor) => (
                    <li key={competitor.website} className="p-4">
                      <p className="font-sans-semibold text-ink">
                        <OutLink href={competitor.website}>{competitor.name}</OutLink>
                      </p>
                      <p className="mt-1 text-sm text-ink-muted">{competitor.about}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyBlock title="No competitors found">
                  Check that your product&apos;s category uses the words a buyer would search for.
                </EmptyBlock>
              )}
              <aside className="h-fit">
                <ComingSoon items={SOON} />
              </aside>
            </div>
          </div>
        );
      }}
    </SearchGate>
  );
}
