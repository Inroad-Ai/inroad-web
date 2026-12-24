"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function ConnectionsPage({ state }: LedgerPageProps) {
  return (
    <Page title="Connections" icon="link">
      {state}
    </Page>
  );
}
