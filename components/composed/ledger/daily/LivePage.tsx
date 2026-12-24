"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function LivePage({ state }: LedgerPageProps) {
  return (
    <Page title="Live work" icon="flow">
      {state}
    </Page>
  );
}
