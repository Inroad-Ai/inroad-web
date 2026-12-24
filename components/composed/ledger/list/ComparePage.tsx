"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function ComparePage({ state }: LedgerPageProps) {
  return (
    <Page title="Compare" icon="cols">
      {state}
    </Page>
  );
}
