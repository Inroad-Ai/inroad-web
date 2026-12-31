"use client";

import { useState } from "react";

import { Skeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";
import type { ProductSuggestion } from "@/lib/api-client/client";
import type { ProductRef } from "@/lib/data/founder";
import { useSiteCheck } from "@/lib/data/founder-reports";
import type { SiteCheck } from "@/lib/founder/reports-api";
import { siteAnswers } from "@/lib/founder/site-report";
import { siteFindings, type SiteArea } from "@/lib/founder/site-score";

import { DismissNote } from "../shared/DismissNote";
import { ReportFixes } from "./ReportFixes";
import { ReportPages } from "./ReportPages";
import { BuyerQuestions, SearchPreview, SharePreview } from "./ReportPreviews";
import { ReportScore } from "./ReportScore";

function factsOf(check: SiteCheck | null): string[] {
  if (check?.status !== "done") return [];
  const { lookup, seconds, pages } = check;
  return [
    seconds ? `Opens in ${seconds} ${seconds === 1 ? "second" : "seconds"}` : null,
    lookup?.words ? `${lookup.words} words on the home page` : null,
    lookup?.weight_kb ? `${lookup.weight_kb} KB` : null,
    pages?.length ? `${pages.length} pages opened` : null,
    lookup?.built_with ? `Built with ${lookup.built_with}` : null,
  ].filter((fact): fact is string => fact !== null);
}

/** The website as a buyer, Google and an AI assistant see it. The score and its four areas are
 * across the top; below, what to change is on the left and how the site looks on the right. */
export function SiteReport({
  target,
  address,
  name,
  found,
}: {
  target: ProductRef;
  address: string;
  name: string;
  /** The last finished read of the site. */
  found: ProductSuggestion;
}) {
  const checked = useSiteCheck(target);
  const [area, setArea] = useState<SiteArea | null>(null);
  const check = checked.status === "ready" ? checked.data : null;
  const answers = siteAnswers(found);

  // The score waits for the whole check, so it does not jump once it arrives.
  if (checked.status === "loading") {
    return (
      <div className="grid gap-4">
        <p role="status" className="flex items-center gap-2 text-sm text-ink-muted">
          <Spinner />
          {`Opening ${address} and checking it, a few seconds`}
        </p>
        <Skeleton className="h-52 w-full rounded-card" />
        <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Skeleton className="h-96 w-full rounded-card" />
          <Skeleton className="h-96 w-full rounded-card" />
        </div>
      </div>
    );
  }

  const findings = siteFindings(answers, check);
  const lookup = check?.lookup ?? null;
  return (
    <div className="grid gap-5">
      {check?.status === "done" ? null : (
        <DismissNote id={`site-check:${address}`}>
          Your site did not open for the speed, search and safety checks just now. This covers what
          we read earlier.
        </DismissNote>
      )}
      <ReportScore
        name={name}
        address={address}
        findings={findings}
        lookup={lookup}
        facts={factsOf(check)}
        area={area}
        onArea={setArea}
      />
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="grid min-w-0 gap-5">
          <ReportFixes
            key={area ?? "all"}
            address={address}
            findings={findings}
            area={area}
            onArea={setArea}
          />
          <ReportPages pages={check?.pages ?? []} />
        </div>
        <div className="grid min-w-0 gap-5">
          {lookup ? <SearchPreview address={address} lookup={lookup} /> : null}
          <BuyerQuestions answers={answers} />
          {lookup ? <SharePreview address={address} lookup={lookup} /> : null}
        </div>
      </div>
    </div>
  );
}
