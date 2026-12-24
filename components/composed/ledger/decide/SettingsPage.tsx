"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function SettingsPage({ state }: LedgerPageProps) {
  return (
    <Page title="Settings" icon="gear">
      {state}
    </Page>
  );
}
