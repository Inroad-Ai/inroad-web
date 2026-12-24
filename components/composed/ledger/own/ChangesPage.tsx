"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function ChangesPage({ state }: LedgerPageProps) {
  return (
    <Page title="What changed" icon="clock">
      {state}
    </Page>
  );
}
