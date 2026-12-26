"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Panel } from "@/components/ui/Panel";
import { Tabs } from "@/components/ui/Tabs";
import { TextLink } from "@/components/ui/TextLink";
import { Claim } from "@/components/composed/workspace/Claim";
import { useResearchRefresh } from "@/lib/data/research";
import type { MatchRatings } from "@/lib/match-ratings";
import type { CompanyDetail } from "@/lib/types";
import type { Company } from "@/lib/workspace/types";

import { CompanyFooter } from "./CompanyFooter";
import { CompanySummary } from "./CompanySummary";
import { HiringTab, PeopleTab, ProductTab, SignalsTab, SourcesTab } from "./CompanyTabs";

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

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-start gap-3 border-b border-line p-5">
        <CompanyLogo logoUrl={detail.logo_url ?? null} seed={company.name} size="md" />
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-xl font-sans-semibold text-ink">
            {detail.matched_role_title ?? company.name}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            {detail.matched_role_title ? `${company.name}. ` : ""}
            {company.oneLiner}
          </p>
          <p className="mt-1 text-sm">
            <TextLink href={`https://${company.domain}`} external>
              {company.domain}
            </TextLink>
          </p>
        </div>
        <Button size="sm" variant="ghost" onClick={onClose}>
          Close
        </Button>
      </header>

      <div className="grid flex-1 auto-rows-max content-start gap-5 overflow-y-auto p-5">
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
        <Panel tone="accent" title="Why it fits you">
          {company.reasons.length > 0 ? (
            <ul className="grid gap-1 text-sm text-ink">
              {company.reasons.map((reason) => (
                <li key={reason.text}>
                  <Claim claim={reason} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-muted">We could not say why yet.</p>
          )}
          {detail.fit_score != null ? (
            <p className="mt-2 text-xs text-ink-muted">Fit {detail.fit_score} of 100</p>
          ) : null}
        </Panel>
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
        {tab === "people" ? <PeopleTab company={company} onRefresh={research.start} /> : null}
        {tab === "news" ? <SignalsTab company={company} /> : null}
        {tab === "sources" ? <SourcesTab company={company} /> : null}
      </div>

      <CompanyFooter
        detail={detail}
        company={company}
        ratings={ratings}
        reading={research.state === "running"}
        onReadAgain={research.start}
        onFindPeople={() => setTab("people")}
      />
    </div>
  );
}
