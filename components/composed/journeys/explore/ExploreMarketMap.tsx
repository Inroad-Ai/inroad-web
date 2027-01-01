"use client";

import { RecordPage } from "@/components/composed/screen/RecordPage";
import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { useExploreCompanies } from "@/lib/data/explore";

import { useRememberVisit } from "./hooks";
import { IndustryRoute, Loaded, type PageName } from "./industry";
import { IndustryTop } from "./IndustryTop";
import { MarketMap } from "./MarketMap";

const PAGE: PageName = { title: "Market map", icon: "mapp" };
const INFO = "Each block is one part of the market. A bigger block has a bigger count.";
const WHAT = "the map of this market";

function MapBody({ slug }: { slug: string }) {
  const state = useExploreCompanies(slug);
  const market = state.status === "ready" ? state.data : null;
  useRememberVisit(
    market ? { href: `/explore/${slug}/map`, label: `${market.name}: market map` } : null,
  );
  return (
    <Loaded state={state} page={PAGE} what={WHAT}>
      {(m) => (
        <>
          <IndustryTop slug={m.slug} name={m.name} current="map" label={PAGE.title} />
          {m.parts.length > 0 ? (
            <MarketMap market={m} page={{ ...PAGE, info: INFO }} />
          ) : (
            <RecordPage {...PAGE} info={INFO}>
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
            </RecordPage>
          )}
        </>
      )}
    </Loaded>
  );
}

export function ExploreMarketMap({ industry }: { industry?: string }) {
  return (
    <Screen>
      <IndustryRoute industry={industry} page={PAGE} what={WHAT}>
        {(slug) => <MapBody slug={slug} />}
      </IndustryRoute>
    </Screen>
  );
}
