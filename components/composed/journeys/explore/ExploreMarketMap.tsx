"use client";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { useExploreCompanies } from "@/lib/data/explore";

import { useRememberVisit } from "./hooks";
import { IndustryNav, IndustryRoute, Loaded } from "./industry";
import { MarketMap } from "./MarketMap";
import { Trail } from "./Trail";

const WHAT = "the map of this market";

function MapBody({ slug }: { slug: string }) {
  const state = useExploreCompanies(slug);
  const market = state.status === "ready" ? state.data : null;
  useRememberVisit(
    market ? { href: `/explore/${slug}/map`, label: `${market.name}: market map` } : null,
  );
  return (
    <Loaded state={state} what={WHAT}>
      {(m) => (
        <>
          <Trail
            crumbs={[{ label: m.name, href: `/explore/${m.slug}` }, { label: "Market map" }]}
          />
          <IndustryNav slug={m.slug} current="map" />
          {m.parts.length > 0 ? (
            <MarketMap market={m} />
          ) : (
            <EmptyBlock
              title="No parts to map yet"
              action={
                <Button href={`/explore/${m.slug}`} variant="quiet" size="sm">
                  Back to {m.name}
                </Button>
              }
            >
              We have not split {m.name} into parts. The map shows here as soon as we do.
            </EmptyBlock>
          )}
        </>
      )}
    </Loaded>
  );
}

export function ExploreMarketMap({ industry }: { industry?: string }) {
  return (
    <Screen>
      <PageHeader
        title="Market map"
        icon="compass"
        info="Each block is one part of the market. A bigger block has a bigger count."
      />
      <IndustryRoute industry={industry} what={WHAT}>
        {(slug) => <MapBody slug={slug} />}
      </IndustryRoute>
    </Screen>
  );
}
