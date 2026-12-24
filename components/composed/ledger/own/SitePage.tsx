"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function SitePage({ state }: LedgerPageProps) {
  return (
    <Page title="Website report" icon="globe">
      {state}
    </Page>
  );
}
