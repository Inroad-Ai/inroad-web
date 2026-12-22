"use client";

import { useState } from "react";

import {
  HiringTab,
  OverviewTab,
  PeopleTab,
  ProductTab,
  SignalsTab,
  SourcesTab,
  YouAndThemTab,
} from "@/components/composed/journeys/company/CompanyTabs";
import { HiringTag } from "@/components/composed/journeys/company/parts";
import {
  useNewRoles,
  useSaved,
  useStages,
} from "@/components/composed/journeys/jobseeker/useJobseeker";
import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Menu } from "@/components/ui/Menu";
import { Tabs } from "@/components/ui/Tabs";
import { dateOf } from "@/lib/workspace/dates";
import { useCompany } from "@/lib/data/companies";
import { usePeople } from "@/lib/data/people";
import { useResearchRefresh } from "@/lib/data/research";
import { STAGES, researchedDaysAgo, rolesFor } from "@/lib/workspace/jobseeker-state";
import type { Company, CompanyContext } from "@/lib/workspace/types";

type TabId = "you" | "overview" | "hiring" | "product" | "people" | "signals" | "sources";

const LABELS: Record<TabId, string> = {
  you: "You and them",
  overview: "Overview",
  hiring: "Hiring",
  product: "Product and market",
  people: "People",
  signals: "Signals",
  sources: "Sources",
};

/** First tab differs by context, section 8 of the spec. */
const ORDER: Record<CompanyContext, TabId[]> = {
  job: ["you", "overview", "hiring", "product", "people", "signals", "sources"],
  customer: ["overview", "product", "people", "signals", "hiring", "sources"],
  competitor: ["product", "overview", "signals", "people", "hiring", "sources"],
  explore: ["overview", "product", "hiring", "people", "signals", "sources"],
};

function Body({ company }: { company: Company }) {
  const newRoles = useNewRoles();
  const { isSaved, toggle } = useSaved();
  const { stages, move } = useStages();
  const research = useResearchRefresh(company.domain);
  const everyone = usePeople();
  const order = ORDER[company.context];
  const [tab, setTab] = useState<TabId>(order[0]);
  const [note, setNote] = useState<string | null>(null);

  const roles = rolesFor(company, newRoles);
  const entry = stages[company.id];
  const firstPerson = (everyone.status === "ready" ? everyone.data : []).find((p) =>
    company.peopleIds.includes(p.id),
  );
  const refreshBusy = research.state === "running";

  return (
    <div>
      <header className="mb-5 flex flex-wrap items-start gap-4">
        <CompanyLogo logoUrl={null} seed={company.name} size="lg" />
        <div className="min-w-0 flex-1">
          <h1 className="font-serif text-3xl text-ink">{company.name}</h1>
          <p className="mt-1 text-sm text-ink-muted">{company.oneLiner}</p>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <span>
              {company.domain}, {company.city}
              {company.size ? `, ${company.size}` : ""}
              {company.stage ? `, ${company.stage}` : ""}
            </span>
            <HiringTag company={company} roles={roles} />
          </p>
          <p className="mt-1 text-xs text-ink-faint">
            Researched {dateOf(researchedDaysAgo(company, false))}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="quiet"
            size="xs"
            disabled={refreshBusy}
            onClick={() => {
              setNote(null);
              research.start();
            }}
          >
            Refresh
          </Button>
          <Button
            variant={isSaved(company.id) ? "quiet" : "primary"}
            size="xs"
            onClick={() => {
              toggle(company.id);
              setNote(
                isSaved(company.id)
                  ? `${company.name} removed from saved.`
                  : `${company.name} saved.`,
              );
            }}
          >
            {isSaved(company.id) ? "Saved" : "Save"}
          </Button>
          {company.context === "job" ? (
            <Menu
              label="Stage"
              trigger={entry ? `Stage: ${entry.stage}` : "Add to Stages"}
              items={STAGES.map((s) => ({
                key: s,
                label: s,
                onSelect: () => {
                  move(company.id, s);
                  setNote(`${company.name} moved to ${s}. See it in Stages.`);
                },
              }))}
            />
          ) : null}
          {firstPerson ? (
            <Button href={`/messages/new?person=${firstPerson.id}`} size="xs">
              Write to someone
            </Button>
          ) : (
            <Button size="xs" onClick={() => setTab("people")}>
              Write to someone
            </Button>
          )}
        </div>
      </header>

      {note ? (
        <p role="status" className="mb-4 rounded-nest bg-surface-raised px-3 py-2 text-sm text-ink">
          {note}
        </p>
      ) : null}
      {research.state === "running" ? (
        <p role="status" className="mb-5 rounded-md border border-line-strong p-4 text-sm text-ink">
          Researching {company.name} again. This takes a minute or two.
        </p>
      ) : null}
      {research.state === "failed" ? (
        <p role="alert" className="mb-5 text-sm text-danger">
          The refresh did not finish. Try again in a moment.
        </p>
      ) : null}

      <div className="mb-5">
        <Tabs
          variant="underline"
          activeId={tab}
          onChange={(id) => setTab(id as TabId)}
          items={order.map((id) => ({ id, label: LABELS[id] }))}
        />
      </div>

      {tab === "you" ? <YouAndThemTab company={company} roles={roles} /> : null}
      {tab === "overview" ? <OverviewTab company={company} /> : null}
      {tab === "hiring" ? <HiringTab company={company} roles={roles} /> : null}
      {tab === "product" ? <ProductTab company={company} /> : null}
      {tab === "people" ? (
        <PeopleTab
          company={company}
          onRefresh={() => {
            setNote(null);
            research.start();
          }}
        />
      ) : null}
      {tab === "signals" ? <SignalsTab company={company} /> : null}
      {tab === "sources" ? <SourcesTab company={company} /> : null}
    </div>
  );
}

export function CompanyPage({ id }: { id: string }) {
  const state = useCompany(id);
  const company = state.status === "ready" ? state.data : null;
  if (state.status === "loading") return <p className="text-sm text-ink-muted">Loading.</p>;
  return (
    <Screen instant>
      {state.status === "error" ? (
        <EmptyBlock
          title="We could not load this company"
          action={
            <Button href="/companies" variant="quiet" size="sm">
              Back to companies
            </Button>
          }
        >
          {state.message}
        </EmptyBlock>
      ) : company ? (
        <Body key={company.id} company={company} />
      ) : (
        <EmptyBlock
          title="We could not find this company"
          action={
            <Button href="/companies" variant="quiet" size="sm">
              Back to companies
            </Button>
          }
        >
          The link may be old, or the company was removed. Open the list to pick another.
        </EmptyBlock>
      )}
    </Screen>
  );
}
