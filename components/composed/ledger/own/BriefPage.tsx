"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function BriefPage({ state }: LedgerPageProps) {
  return (
    <Page title="Your brief" icon="file">
      {state}
    </Page>
  );
}
