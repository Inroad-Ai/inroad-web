"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function NotificationsPage({ state }: LedgerPageProps) {
  return (
    <Page title="Notifications" icon="bell">
      {state}
    </Page>
  );
}
