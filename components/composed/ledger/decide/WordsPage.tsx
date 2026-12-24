"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function WordsPage({ state }: LedgerPageProps) {
  return (
    <Page title="How we write" icon="edit">
      {state}
    </Page>
  );
}
