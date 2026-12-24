"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function ListPage({ state }: LedgerPageProps) {
  return (
    <Page title="List" icon="list">
      {state}
    </Page>
  );
}
