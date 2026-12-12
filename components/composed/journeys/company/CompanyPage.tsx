"use client";

import { useEffect, useState } from "react";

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
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Tabs } from "@/components/ui/Tabs";
import { dateOf } from "@/lib/workspace/dates";
import { useCompany } from "@/lib/data/companies";
import { dataSource } from "@/lib/data/flags";
import { usePeople } from "@/lib/data/people";
import { useResearchRefresh } from "@/lib/data/research";
import { JS_KEYS, STAGES, researchedDaysAgo, rolesFor } from "@/lib/workspace/jobseeker-state";
import { useUserState } from "@/lib/workspace/store";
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

const STEPS = ["Site and team", "Roles", "Facts", "News", "People"] as const;
const NO_FLAGS: Record<string, boolean> = {};

function RefreshPanel({ company, onDone }: { company: Company; onDone: () => void }) {
  const [step, setStep] = useState(0);
  const oldest = Math.max(0, ...company.sources.map((s) => s.readDaysAgo));
  // Only stale parts are read again; a part read within 7 days is skipped.
  const stale = (i: number) => (i < 2 ? oldest > 7 : true);

  useEffect(() => {
    if (step >= STEPS.length) {
      const t = window.setTimeout(onDone, 400);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setStep(step + 1), stale(step) ? 800 : 200);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  return (
    <div role="status" className="mb-5 rounded-md border border-line-strong p-4">
      <p className="text-sm font-sans-semibold text-ink">Refreshing research</p>
      <ProgressBar
        value={step / STEPS.length}
        pulse
        thick
        className="mt-2"
        label="Refresh progress"
      />
      <ul className="mt-3 grid gap-1 text-sm sm:grid-cols-5">
        {STEPS.map((s, i) => (
          <li key={s} className={i < step ? "text-ink" : "text-ink-muted"}>
            {s}:{" "}
            {i < step ? (stale(i) ? "Updated" : "Up to date") : i === step ? "Reading" : "Waiting"}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Body({ company }: { company: Company }) {
  const newRoles = useNewRoles();
  const { isSaved, toggle } = useSaved();
  const { stages, move, remove, canRemove } = useStages();
  const live = dataSource("companies") === "live";
  const research = useResearchRefresh(company.domain);
  const everyone = usePeople();
  const [refreshedMap, setRefreshedMap] = useUserState<Record<string, boolean>>(
    JS_KEYS.refreshed,
    NO_FLAGS,
  );
  const order = ORDER[company.context];
  const [tab, setTab] = useState<TabId>(order[0]);
  const [refreshing, setRefreshing] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const roles = rolesFor(company, newRoles);
  const refreshed = Boolean(refreshedMap[company.id]);
  const entry = stages[company.id];
  const firstPerson = (everyone.status === "ready" ? everyone.data : []).find((p) =>
    company.peopleIds.includes(p.id),
  );
  const refreshBusy = live ? research.state === "running" : refreshing;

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
            Researched {dateOf(researchedDaysAgo(company, refreshed))}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="quiet"
            size="xs"
            disabled={refreshBusy}
            onClick={() => {
              setNote(null);
              if (live) research.start();
              else setRefreshing(true);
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
              items={[
                ...STAGES.map((s) => ({
                  key: s,
                  label: s,
                  onSelect: () => {
                    move(company.id, s);
                    setNote(`${company.name} moved to ${s}. See it in Stages.`);
                  },
                })),
                ...(entry && canRemove
                  ? [
                      {
                        key: "remove",
                        label: "Remove from Stages",
                        onSelect: () => {
                          remove(company.id);
                          setNote(`${company.name} removed from Stages.`);
                        },
                      },
                    ]
                  : []),
              ]}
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
      {live && research.state === "running" ? (
        <p role="status" className="mb-5 rounded-md border border-line-strong p-4 text-sm text-ink">
          Researching {company.name} again. This takes a minute or two.
        </p>
      ) : null}
      {live && research.state === "failed" ? (
        <p role="alert" className="mb-5 text-sm text-danger">
          The refresh did not finish. Try again in a moment.
        </p>
      ) : null}
      {!live && refreshing ? (
        <RefreshPanel
          company={company}
          onDone={() => {
            setRefreshing(false);
            setRefreshedMap({ ...refreshedMap, [company.id]: true });
            setNote("Research is up to date.");
          }}
        />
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
            if (live) research.start();
            else setRefreshing(true);
          }}
        />
      ) : null}
      {tab === "signals" ? <SignalsTab company={company} /> : null}
      {tab === "sources" ? <SourcesTab company={company} refreshed={refreshed} /> : null}
    </div>
  );
}

export function CompanyPage({ id }: { id: string }) {
  const state = useCompany(id);
  const company = state.status === "ready" ? state.data : null;
  if (state.status === "loading") return <p className="text-sm text-ink-muted">Loading.</p>;
  return (
    <Screen what="this company" instant={dataSource("companies") === "live"}>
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
