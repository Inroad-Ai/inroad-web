"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function WritePage({ state }: LedgerPageProps) {
  return (
    <Page title="Write" icon="mail">
      {state}
    </Page>
  );
}
