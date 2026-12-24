"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function RulesPage({ state }: LedgerPageProps) {
  return (
    <Page title="How we choose" icon="filter">
      {state}
    </Page>
  );
}
