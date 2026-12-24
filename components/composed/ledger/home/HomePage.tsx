"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function HomePage({ state }: LedgerPageProps) {
  return (
    <Page title="Home" icon="home">
      {state}
    </Page>
  );
}
