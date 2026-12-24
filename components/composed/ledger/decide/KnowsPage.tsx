"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function KnowsPage({ state }: LedgerPageProps) {
  return (
    <Page title="What InRoad knows" icon="brain">
      {state}
    </Page>
  );
}
