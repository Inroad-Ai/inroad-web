"use client";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { useExploreCompanies } from "@/lib/data/explore";

import { useRememberVisit } from "./hooks";
import { IndustryNav, IndustryRoute, Loaded } from "./industry";
import { MarketCompanies } from "./MarketCompanies";
import { Trail } from "./Trail";

const WHAT = "the companies in this market";

function CompaniesBody({ slug }: { slug: string }) {
  const state = useExploreCompanies(slug);
  const market = state.status === "ready" ? state.data : null;
  useRememberVisit(
    market ? { href: `/explore/${slug}/companies`, label: `${market.name}: companies` } : null,
  );
  return (
    <Loaded state={state} what={WHAT}>
      {(m) => (
        <>
          <Trail crumbs={[{ label: m.name, href: `/explore/${m.slug}` }, { label: "Companies" }]} />
          <IndustryNav slug={m.slug} current="companies" />
          {m.companies.length > 0 ? (
            <MarketCompanies market={m} />
          ) : (
            <EmptyBlock
              title="No company yet"
              action={
                <Button href={`/explore/${m.slug}`} variant="quiet" size="sm">
                  Back to {m.name}
                </Button>
              }
            >
              We have not read any company in {m.name}. They show here as soon as we do.
            </EmptyBlock>
          )}
        </>
      )}
    </Loaded>
  );
}

export function ExploreMarketCompanies({ industry }: { industry?: string }) {
  return (
    <Screen>
      <PageHeader
        title="Companies"
        icon="building"
        info="Companies that show where the market goes. A dash means we did not find that fact."
      />
      <IndustryRoute industry={industry} what={WHAT}>
        {(slug) => <CompaniesBody slug={slug} />}
      </IndustryRoute>
    </Screen>
  );
}
