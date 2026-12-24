"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function MarketMapPage({ state }: LedgerPageProps) {
  return (
    <Page title="Market map" icon="map">
      {state}
    </Page>
  );
}
