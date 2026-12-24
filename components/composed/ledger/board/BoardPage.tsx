"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function BoardPage({ state }: LedgerPageProps) {
  return (
    <Page title="Board" icon="cols">
      {state}
    </Page>
  );
}
