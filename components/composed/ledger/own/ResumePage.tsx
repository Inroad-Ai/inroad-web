"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function ResumePage({ state }: LedgerPageProps) {
  return (
    <Page title="Your resume" icon="file">
      {state}
    </Page>
  );
}
