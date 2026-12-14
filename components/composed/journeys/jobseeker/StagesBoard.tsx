"use client";

import Link from "next/link";
import { useState } from "react";

import { useStages } from "@/components/composed/journeys/jobseeker/useJobseeker";
import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Select } from "@/components/ui/Select";
import { Tabs } from "@/components/ui/Tabs";
import { useCompanies } from "@/lib/data/companies";
import { usePeople } from "@/lib/data/people";
import { STAGES, stageLine, type Stage } from "@/lib/workspace/jobseeker-state";

type View = "board" | "list" | "people";
const MIN_MESSAGES = 10;

function StagePicker({
  name,
  value,
  onChange,
}: {
  name: string;
  value: Stage;
  onChange: (s: Stage) => void;
}) {
  return (
    <Select
      aria-label={`Move ${name} to another stage`}
      value={value}
      onChange={(e) => onChange(e.target.value as Stage)}
    >
      {STAGES.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </Select>
  );
}

function Body() {
  const { stages, move, moveError } = useStages();
  const [view, setView] = useState<View>("board");
  const companiesState = useCompanies();
  const peopleState = usePeople();
  const allCompanies = companiesState.status === "ready" ? companiesState.data : [];
  const allPeople = peopleState.status === "ready" ? peopleState.data : [];

  const rows = Object.entries(stages)
    .map(([id, entry]) => ({ id, entry, company: allCompanies.find((c) => c.id === id) }))
    .filter((r) => r.company);

  if (rows.length === 0) {
    return (
      <div>
        <PageTitle title="Stages" sub="Where each company stands." />
        <EmptyBlock
          title="No companies in Stages yet"
          action={
            <Button href="/research" size="sm">
              Find companies
            </Button>
          }
        >
          Add a company from its page and it appears here, in the Researched column.
        </EmptyBlock>
      </div>
    );
  }

  const sent = rows.filter((r) => r.entry.stage !== "Researched").length;
  const week = rows.filter((r) => Date.now() - r.entry.since < 7 * 86_400_000).length;
  const open = rows.filter(
    (r) => r.entry.stage === "Responded" || r.entry.stage === "Interviewing",
  );
  const peopleRows = rows.flatMap((r) =>
    allPeople.filter((p) => p.companyId === r.id).map((p) => ({ person: p, row: r })),
  );

  return (
    <div>
      <PageTitle title="Stages" sub="Where each company stands." />
      <div className="grid gap-8 lg:grid-cols-[1fr_18rem]">
        <div>
          <Tabs
            variant="underline"
            activeId={view}
            onChange={(v) => setView(v as View)}
            items={[
              { id: "board", label: "Board" },
              { id: "list", label: "List" },
              { id: "people", label: "People" },
            ]}
          />
          {moveError ? (
            <p role="alert" className="mt-3 text-sm text-danger">
              {moveError}
            </p>
          ) : null}
          <div className="mt-4">
            {view === "board" ? (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                {STAGES.map((stage) => {
                  const col = rows.filter((r) => r.entry.stage === stage);
                  return (
                    <section
                      key={stage}
                      aria-label={stage}
                      className="rounded-md bg-surface-raised p-2"
                    >
                      <h2 className="px-1 py-1 text-xs font-sans-semibold text-ink-muted">
                        {stage} ({col.length})
                      </h2>
                      <ul className="space-y-2">
                        {col.map((r) => (
                          <li key={r.id} className="rounded-md border border-line bg-surface p-3">
                            <Link
                              href={`/companies/${r.id}`}
                              className="text-sm font-sans-semibold text-ink underline-offset-4 hover:underline"
                            >
                              {r.company!.name}
                            </Link>
                            <p className="mt-1 text-xs text-ink-muted">{stageLine(r.entry)}</p>
                            <div className="mt-2">
                              <StagePicker
                                name={r.company!.name}
                                value={r.entry.stage}
                                onChange={(s) => move(r.id, s)}
                              />
                            </div>
                          </li>
                        ))}
                        {col.length === 0 ? (
                          <li className="px-1 py-2 text-xs text-ink-faint">Nobody here</li>
                        ) : null}
                      </ul>
                    </section>
                  );
                })}
              </div>
            ) : null}

            {view === "list" ? (
              <ul className="divide-y divide-line">
                {rows.map((r) => (
                  <li key={r.id} className="flex flex-wrap items-center gap-3 py-3">
                    <CompanyLogo logoUrl={null} seed={r.company!.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/companies/${r.id}`}
                        className="text-sm font-sans-semibold text-ink underline-offset-4 hover:underline"
                      >
                        {r.company!.name}
                      </Link>
                      <p className="text-xs text-ink-muted">{stageLine(r.entry)}</p>
                    </div>
                    <StagePicker
                      name={r.company!.name}
                      value={r.entry.stage}
                      onChange={(s) => move(r.id, s)}
                    />
                  </li>
                ))}
              </ul>
            ) : null}

            {view === "people" ? (
              peopleRows.length === 0 ? (
                <EmptyBlock title="No people yet">
                  People appear here once a company in Stages has someone to meet.
                </EmptyBlock>
              ) : (
                <ul className="divide-y divide-line">
                  {peopleRows.map(({ person, row }) => (
                    <li key={person.id} className="flex flex-wrap items-center gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/contacts/${person.id}`}
                          className="text-sm font-sans-semibold text-ink underline-offset-4 hover:underline"
                        >
                          {person.name}
                        </Link>
                        <p className="text-xs text-ink-muted">
                          {person.headline} at {row.company!.name}
                        </p>
                      </div>
                      <Badge tone="neutral">{row.entry.stage}</Badge>
                    </li>
                  ))}
                </ul>
              )
            ) : null}
          </div>
        </div>

        <aside className="space-y-6 text-sm">
          <section>
            <h2 className="font-serif text-lg text-ink">This week</h2>
            <p className="mt-1 text-ink-muted">
              {week === 0
                ? "Nothing moved this week."
                : `${week} ${week === 1 ? "company moved" : "companies moved"} this week, ${open.length} waiting on you.`}
            </p>
          </section>
          <section>
            <h2 className="font-serif text-lg text-ink">What is working</h2>
            <p className="mt-1 text-ink-muted">
              {sent >= MIN_MESSAGES
                ? "Enough messages to compare. Replies are strongest where you went through a warm path."
                : `We compare once you have sent ${MIN_MESSAGES} messages. You have sent ${sent}, so any pattern now would be a guess.`}
            </p>
          </section>
          <section>
            <h2 className="font-serif text-lg text-ink">Outcomes to record</h2>
            {open.length === 0 ? (
              <p className="mt-1 text-ink-muted">Nothing to record yet.</p>
            ) : (
              <ul className="mt-2 space-y-3">
                {open.map((r) => (
                  <li key={r.id}>
                    <p className="font-sans-semibold text-ink">{r.company!.name}</p>
                    <div className="mt-1 flex flex-wrap gap-2">
                      <Button
                        variant="quiet"
                        size="xs"
                        onClick={() => move(r.id, "Closed", "Offer")}
                      >
                        Offer
                      </Button>
                      <Button
                        variant="quiet"
                        size="xs"
                        onClick={() => move(r.id, "Closed", "Not moving forward")}
                      >
                        Not moving forward
                      </Button>
                      <Button href={`/companies/${r.id}/prep`} variant="ghost" size="xs">
                        Prep
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

export function StagesBoard() {
  return (
    <Screen what="Stages">
      <Body />
    </Screen>
  );
}
