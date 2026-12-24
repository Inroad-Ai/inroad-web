"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function IntroPage({ state }: LedgerPageProps) {
  return (
    <Page title="Your introduction" icon="user">
      {state}
    </Page>
  );
}
