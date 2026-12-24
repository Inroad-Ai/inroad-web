"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function ReportsPage({ state }: LedgerPageProps) {
  return (
    <Page title="Reports" icon="bars">
      {state}
    </Page>
  );
}
