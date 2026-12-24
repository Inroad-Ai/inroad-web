"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function AskPage({ state }: LedgerPageProps) {
  return (
    <Page title="Ask InRoad" icon="chat">
      {state}
    </Page>
  );
}
