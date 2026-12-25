"use client";

import { useState } from "react";

import { siteAddress, siteStats, siteStore, SITE_FIXES, SITE_PAGES } from "@/lib/ledger/own-site";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";

import { OwnPage } from "./OwnPage";
import { RunLine } from "./RunLine";
import { SiteFixes } from "./SiteFixes";
import { SitePreview } from "./SitePreview";
import { SiteStart } from "./SiteStart";
import { SiteStats } from "./SiteStats";
import { useRun } from "./use-run";

/** What a buyer sees on the website, and four lines that would make it clearer. */
export function SitePage({ state }: LedgerPageProps) {
  const site = useStore(siteStore);
  const [open, setOpen] = useState<string | null>(SITE_FIXES[0]?.id ?? null);
  const run = useRun(
    SITE_PAGES.length,
    () => {
      siteStore.set((current) => ({ ...current, readAt: "just now" }));
      const left = SITE_FIXES.length - siteStore.get().done.length;
      showToast(
        left ? `Read all 8 pages. ${left} things left to fix` : "Read all 8 pages. All is clear",
      );
    },
    600,
  );
  return (
    <OwnPage
      page="site"
      title="Website report"
      icon="globe"
      tip={`What a buyer sees on ${siteAddress(site)}`}
      state={state}
      start={<SiteStart />}
      actions={
        <Button icon="ref" onClick={run.start} disabled={run.running}>
          Read my website again
        </Button>
      }
    >
      {run.running ? (
        <RunLine
          text={`Reading page ${run.step + 1} of ${SITE_PAGES.length}: ${SITE_PAGES[run.step]}`}
          detail={`Last read ${site.readAt}`}
          onStop={run.stop}
        />
      ) : null}
      <SiteStats stats={siteStats(site.done)} />
      <div className="wrg">
        <SitePreview address={siteAddress(site)} open={open} done={site.done} onPick={setOpen} />
        <SiteFixes open={open} done={site.done} onPick={setOpen} />
      </div>
    </OwnPage>
  );
}
