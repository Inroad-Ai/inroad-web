"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function HistoryPage({ state }: LedgerPageProps) {
  return (
    <Page title="History" icon="clock">
      {state}
    </Page>
  );
}
