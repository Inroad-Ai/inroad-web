"use client";

import { Screen } from "@/components/composed/screen/Screen";
import { useExploreCompanies } from "@/lib/data/explore";

import { useRememberVisit } from "./hooks";
import { IndustryRoute, Loaded, type PageName } from "./industry";
import { IndustryTop } from "./IndustryTop";
import { MarketCompanies } from "./MarketCompanies";

const PAGE: PageName = { title: "Companies", icon: "building" };
const WHAT = "the companies in this market";

function CompaniesBody({ slug }: { slug: string }) {
  const state = useExploreCompanies(slug);
  const market = state.status === "ready" ? state.data : null;
  useRememberVisit(
    market ? { href: `/explore/${slug}/companies`, label: `${market.name}: companies` } : null,
  );
  return (
    <Loaded state={state} page={PAGE} what={WHAT}>
      {(m) => (
        <>
          <IndustryTop slug={m.slug} name={m.name} current="companies" label={PAGE.title} />
          <MarketCompanies market={m} page={PAGE} />
        </>
      )}
    </Loaded>
  );
}

export function ExploreMarketCompanies({ industry }: { industry?: string }) {
  return (
    <Screen>
      <IndustryRoute industry={industry} page={PAGE} what={WHAT}>
        {(slug) => <CompaniesBody slug={slug} />}
      </IndustryRoute>
    </Screen>
  );
}
