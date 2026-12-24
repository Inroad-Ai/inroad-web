"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function PrepPage({ state }: LedgerPageProps) {
  return (
    <Page title="Prepare" icon="cal">
      {state}
    </Page>
  );
}
