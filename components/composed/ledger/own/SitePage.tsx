"use client";

import { useState } from "react";

import {
  OWN_FIXES,
  siteAddress,
  siteStats,
  siteStore,
  SITE_FIXES,
  SITE_PAGES,
} from "@/lib/ledger/own-site";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { useFirstDay } from "../shell/use-first-day";
import { useShownTime } from "../shell/use-shown-time";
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
  const shown = useShownTime();
  const { fresh, own } = useFirstDay();
  const fixes = own ? OWN_FIXES : SITE_FIXES;
  const [open, setOpen] = useState<string | null>(SITE_FIXES[0]?.id ?? null);
  const run = useRun(
    SITE_PAGES.length,
    () => {
      siteStore.set((current) => ({ ...current, readAt: "just now" }));
      const left = fixes.length - siteStore.get().done.length;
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
      isEmpty={own && !site.address}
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
          detail={`Last read ${shown(site.readAt)}`}
          onStop={run.stop}
        />
      ) : null}
      {own ? (
        <p className="ld">Three things that make every website clearer. Check yours for them.</p>
      ) : (
        <SiteStats stats={siteStats(site.done)} />
      )}
      <div className={own ? undefined : "wrg"}>
        {own ? null : (
          <SitePreview address={siteAddress(site)} open={open} done={site.done} onPick={setOpen} />
        )}
        <SiteFixes
          fixes={fixes}
          fresh={fresh}
          own={own}
          open={open}
          done={site.done}
          onPick={setOpen}
        />
      </div>
    </OwnPage>
  );
}
