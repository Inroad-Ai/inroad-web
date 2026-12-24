"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function DonePage({ state }: LedgerPageProps) {
  return (
    <Page title="Done" icon="check">
      {state}
    </Page>
  );
}
