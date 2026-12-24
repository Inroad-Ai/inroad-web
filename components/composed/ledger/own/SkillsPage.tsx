"use client";

import { Page } from "../shell/Page";
import type { LedgerPageProps } from "../states/page-props";

export function SkillsPage({ state }: LedgerPageProps) {
  return (
    <Page title="What jobs ask for" icon="bars">
      {state}
    </Page>
  );
}
