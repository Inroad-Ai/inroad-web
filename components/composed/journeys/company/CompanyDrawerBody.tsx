"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Tabs } from "@/components/ui/Tabs";
import { TextLink } from "@/components/ui/TextLink";
import { useJobPeople } from "@/lib/data/job-people";
import { useResearchRefresh } from "@/lib/data/research";
import { whereLine } from "@/lib/jobs/row";
import { isOldPosting, plainDate, postedLine } from "@/lib/match-reason";
import type { MatchRatings } from "@/lib/match-ratings";
import type { CompanyDetail } from "@/lib/types";
import { STAGE_TONES, STAGE_WORDS } from "@/lib/workspace/stage-words";
import type { Company } from "@/lib/workspace/types";

import { CompanyFooter } from "./CompanyFooter";
import { CompanySummary } from "./CompanySummary";
import { HiringTab, PeopleTab, ProductTab, SignalsTab, SourcesTab } from "./CompanyTabs";
import { WhyItFits } from "./WhyItFits";

type TabId = "summary" | "openings" | "product" | "people" | "news" | "sources";

const TABS: { id: TabId; label: string }[] = [
  { id: "summary", label: "Summary" },
  { id: "openings", label: "Openings" },
  { id: "product", label: "Product" },
  { id: "people", label: "People" },
  { id: "news", label: "News" },
  { id: "sources", label: "Sources" },
];

export function CompanyDrawerBody({
  detail,
  company,
  ratings,
  onClose,
}: {
  detail: CompanyDetail;
  company: Company;
  ratings: MatchRatings;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<TabId>("summary");
  const research = useResearchRefresh(company.domain);
  const people = useJobPeople(detail.id);
  const rating = ratings.get(detail.id, "");
  const read = plainDate(detail.latest_research?.researched_at);
  const dates = [postedLine(detail.matched_posted_text), read ? `Checked ${read}` : null]
    .filter(Boolean)
    .join(". ");

  const site = (
    <TextLink href={`https://${company.domain}`} external>
      {company.domain}
    </TextLink>
  );

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-start gap-3 border-b border-line p-4 sm:p-5">
        <CompanyLogo logoUrl={detail.logo_url ?? null} seed={company.name} size="md" />
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-lg font-sans-semibold sm:text-xl text-ink">
            {detail.matched_role_title ?? company.name}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            {detail.matched_role_title && company.name !== company.domain
              ? `${company.name}. `
              : ""}
            <span className="max-sm:hidden">
              {company.oneLiner} {site}
            </span>
          </p>
          <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <Badge tone={STAGE_TONES[detail.stage]}>{STAGE_WORDS[detail.stage]}</Badge>
            {rating ? <Badge>{rating.verdict === "up" ? "Good fit" : "Not for me"}</Badge> : null}
            {[whereLine(detail), detail.match_facts?.salary, dates].filter(Boolean).join(" · ")}
            {isOldPosting(detail.matched_posted_text) ? (
              <span className="text-warning">Over 90 days old, so it may be closed.</span>
            ) : null}
          </p>
        </div>
        <Button size="sm" variant="ghost" onClick={onClose}>
          Close
        </Button>
      </header>

      <div className="grid flex-1 auto-rows-max content-start gap-5 overflow-y-auto p-4 sm:p-5">
        {research.state === "running" ? (
          <p role="status" className="rounded-card border border-line p-3 text-sm text-ink">
            Reading {company.name} again. This takes a minute or two.
          </p>
        ) : null}
        {research.state === "failed" ? (
          <p role="alert" className="text-sm text-danger">
            The refresh did not finish. Try again in a moment.
          </p>
        ) : null}
        <WhyItFits detail={detail} />
        <p className="text-sm text-ink-muted sm:hidden">
          {company.oneLiner} {site}
        </p>
        <div className="max-w-full overflow-x-auto">
          <Tabs
            variant="underline"
            items={TABS}
            activeId={tab}
            onChange={(next) => setTab(next as TabId)}
          />
        </div>
        {tab === "summary" ? <CompanySummary detail={detail} company={company} /> : null}
        {tab === "openings" ? (
          <HiringTab company={company} roles={company.roles} onRefresh={research.start} />
        ) : null}
        {tab === "product" ? <ProductTab company={company} /> : null}
        {tab === "people" ? <PeopleTab company={company} search={people} /> : null}
        {tab === "news" ? <SignalsTab company={company} /> : null}
        {tab === "sources" ? <SourcesTab company={company} /> : null}
      </div>

      <CompanyFooter
        detail={detail}
        company={company}
        ratings={ratings}
        reading={research.state === "running"}
        onReadAgain={research.start}
        people={people}
      />
    </div>
  );
}
