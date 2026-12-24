"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function ReplyPage({ state }: LedgerPageProps) {
  return (
    <Page title="Reply" icon="mail">
      {state}
    </Page>
  );
}
