"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function LinksPage({ state }: LedgerPageProps) {
  return (
    <Page title="How you are connected" icon="flow">
      {state}
    </Page>
  );
}
