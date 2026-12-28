"use client";

import { FEATURES } from "@/lib/features";
import Link from "next/link";
import { useState } from "react";

import { EmailStatusBadge } from "@/components/composed/email/EmailStatusBadge";
import { Block, FilterChip, Fit } from "@/components/composed/journeys/company/parts";
import { LookupNote } from "@/components/composed/journeys/people/LookupNote";
import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Claim } from "@/components/composed/workspace/Claim";
import { TwoPane } from "@/components/composed/workspace/TwoPane";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Provenance } from "@/components/ui/Provenance";
import { ago, dateOf } from "@/lib/workspace/dates";
import type { JobPeople } from "@/lib/data/job-people";
import { lookupEmail, usePeople } from "@/lib/data/people";
import { lookupProblem, NO_EMAIL_FOUND, type LookupProblem } from "@/lib/outreach/lookup-problem";
import { JS_KEYS, dataQuality, hiringLabel, isStale } from "@/lib/workspace/jobseeker-state";
import { useUserState } from "@/lib/workspace/store";
import {
  HIRING_TEXT,
  type Company,
  type Fact,
  type Person,
  type Role,
  type Signal,
} from "@/lib/workspace/types";

const NO_EMAILS: Record<string, Person["email"]> = {};
const NO_FLAGS: Record<string, boolean> = {};

function factTitle(f: Fact): string {
  return [
    f.source,
    f.sourceUrl,
    f.readDaysAgo !== undefined ? `read ${ago(f.readDaysAgo)}` : null,
    f.confidence ? `${f.confidence} confidence` : null,
  ]
    .filter(Boolean)
    .join(" | ");
}

function QualityBlock({ company }: { company: Company }) {
  const q = dataQuality(company);
  return (
    <Block title="Data quality">
      <p className="text-sm text-ink">{q.summary}</p>
      <p className="mt-1 text-xs text-ink-muted">
        Facts marked Inferred or with Low confidence are shown with their mark, never as settled.
      </p>
    </Block>
  );
}

/** A role counts as verified only while it is fresh: posted within 90 days on a
 * page we read within the last week. */
const isVerified = (r: Role) =>
  r.evidenceKind !== "post" &&
  !isStale(r) &&
  r.checkedDaysAgo !== undefined &&
  r.checkedDaysAgo <= 7;

function sureText(company: Company, roles: Role[]): string {
  const { level } = company.hiring;
  if (level !== "verified" || roles.some(isVerified)) return SURE[level];
  const checked = roles.find((r) => r.checkedDaysAgo !== undefined)?.checkedDaysAgo;
  return checked === undefined
    ? "Medium. An opening was found, but we have not read the page again since."
    : `Medium. An opening was found. We last read the page ${ago(checked)}.`;
}

const SURE: Record<Company["hiring"]["level"], string> = {
  verified: "High. A careers page was read within 7 days.",
  post: "Medium. A company or founder post, not a careers page.",
  signal: "Low. Funding, expansion or a launch is a possible signal, never shown as hiring.",
  growth: "Low. Headcount or traffic changed. This is context only.",
  unknown: "Nothing was found. That does not mean they are not hiring.",
};

export function HiringTab({
  company,
  roles,
  onRefresh,
}: {
  company: Company;
  roles: Role[];
  onRefresh: () => void;
}) {
  const events = company.signals.filter((s) => s.kind === "Hiring" || s.kind === "People");
  return (
    <div className="space-y-6">
      <p className="text-sm text-ink">
        <span className="font-sans-semibold">{hiringLabel(company, roles)}.</span>{" "}
        {HIRING_TEXT[company.hiring.level]}
      </p>
      <Block title="Roles">
        {roles.length === 0 ? (
          <EmptyBlock
            title="No opening found"
            action={
              <Button variant="quiet" size="sm" onClick={onRefresh}>
                Read the company again
              </Button>
            }
          >
            That does not mean they are not hiring. Write to someone on the team to ask, or check
            again after the next refresh.
          </EmptyBlock>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className="text-xs text-ink-muted">
                <tr>
                  <th className="py-2 pr-3 font-sans-semibold">Role</th>
                  <th className="py-2 pr-3 font-sans-semibold">Where</th>
                  <th className="py-2 pr-3 font-sans-semibold">Posted</th>
                  <th className="py-2 pr-3 font-sans-semibold">Evidence</th>
                  <th className="py-2 font-sans-semibold">Fits you</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {roles.map((r) => (
                  <tr key={r.id} className="align-top">
                    <td className="py-2 pr-3 text-ink">
                      {r.title}
                      {isStale(r) ? (
                        <span className="block text-xs text-warning">
                          Over 90 days old. Not recommended.
                        </span>
                      ) : null}
                    </td>
                    <td className="py-2 pr-3 text-ink-muted">{r.where || "Not given"}</td>
                    <td className="py-2 pr-3 text-ink-muted">
                      {r.postedDaysAgo === undefined ? "Not given" : dateOf(r.postedDaysAgo)}
                      {r.checkedDaysAgo !== undefined ? (
                        <span className="block text-xs">Checked {ago(r.checkedDaysAgo)}</span>
                      ) : null}
                    </td>
                    <td className="py-2 pr-3 text-ink-muted">
                      <Provenance kind={isVerified(r) ? "verified" : "public"} />
                      <span className="mt-1 block text-xs">{r.evidence}</span>
                    </td>
                    <td className="py-2">
                      <Fit value={r.fit} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Block>
      {events.length > 0 ? (
        <Block title="Momentum">
          <ul className="space-y-2 text-sm text-ink">
            {events.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-2">
                <span className="w-24 text-xs text-ink-muted">{dateOf(s.daysAgo)}</span>
                <span>{s.text}</span>
                <Provenance kind={s.source} />
              </li>
            ))}
          </ul>
        </Block>
      ) : null}
      <Block title="How sure is this?">
        <p className="text-sm text-ink">{sureText(company, roles)}</p>
      </Block>
    </div>
  );
}

export function ProductTab({ company }: { company: Company }) {
  const p = company.product;
  return (
    <div className="space-y-6">
      <Block title="Product and pricing">
        <p className="max-w-prose text-sm text-ink">{p.description}</p>
        {p.pricing ? (
          <p className="mt-2 text-sm text-ink-muted">
            Pricing: {p.pricing} <Provenance kind="public" />
          </p>
        ) : null}
      </Block>
      <Block title="Customers they name">
        <ul className="flex flex-wrap gap-2 text-sm">
          {p.customers.map((c, i) => (
            <li key={`${c}-${i}`}>
              <Badge tone="neutral">{c}</Badge>
            </li>
          ))}
        </ul>
      </Block>
      {p.challenge ? (
        <Block title="Biggest challenge">
          <p className="text-sm text-ink">
            <Claim claim={{ ...p.challenge, source: "inferred" }} />
          </p>
        </Block>
      ) : null}
      <Block title="Similar companies">
        {company.similar.length === 0 ? (
          <p className="text-sm text-ink-muted">None found yet.</p>
        ) : (
          <ul className="divide-y divide-line rounded-md border border-line">
            {company.similar.map((s, i) => (
              <li key={`${s.name}-${i}`} className="px-4 py-3 text-sm">
                {s.companyId ? (
                  <Link
                    href={`/companies/${s.companyId}`}
                    className="font-sans-semibold text-ink underline underline-offset-4"
                  >
                    {s.name}
                  </Link>
                ) : (
                  <span className="font-sans-semibold text-ink">{s.name}</span>
                )}
                <p className="mt-1 text-ink-muted">Why: {s.why}</p>
                <p className="text-ink-muted">Difference: {s.difference}</p>
              </li>
            ))}
          </ul>
        )}
      </Block>
    </div>
  );
}

const ORDER: Record<string, number> = { Manager: 0, Founder: 0, Leader: 1, Recruiter: 2 };

/** People picked for the job first, then by where they usually sit in a hire. */
const place = (p: Person) => p.contactRank ?? 10 + (ORDER[p.relation ?? ""] ?? 3);

export function PeopleTab({ company, search }: { company: Company; search: JobPeople }) {
  const everyone = usePeople();
  const people = (everyone.status === "ready" ? everyone.data : [])
    .filter((p) => company.peopleIds.includes(p.id))
    .sort((a, b) => place(a) - place(b));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [looking, setLooking] = useState<string | null>(null);
  const [problem, setProblem] = useState<{ id: string; what: LookupProblem } | null>(null);
  const selected = people.find((p) => p.id === selectedId) ?? null;

  if (people.length === 0) {
    return (
      <EmptyBlock
        title="No people found yet"
        action={
          <Button variant="quiet" size="sm" loading={search.searching} onClick={search.start}>
            Find someone to write to
          </Button>
        }
      >
        We look on their team page first, then on other public pages.
      </EmptyBlock>
    );
  }

  function lookup(p: Person) {
    setLooking(p.id);
    setProblem(null);
    lookupEmail(p.id)
      .then((found) => {
        if (!found) setProblem({ id: p.id, what: NO_EMAIL_FOUND });
      })
      .catch((caught: unknown) => setProblem({ id: p.id, what: lookupProblem(caught) }))
      .finally(() => setLooking(null));
  }

  const list = (
    <ul className="divide-y divide-line rounded-md border border-line">
      {people.map((p) => (
        <li key={p.id}>
          <button
            type="button"
            onClick={() => setSelectedId(p.id)}
            aria-current={selectedId === p.id}
            className={`block w-full px-4 py-3 text-left hover:bg-surface-raised ${selectedId === p.id ? "bg-surface-raised" : ""}`}
          >
            <span className="flex flex-wrap items-center gap-2">
              <span className="font-sans-semibold text-ink">{p.name}</span>
              {p.relation ? <Badge tone="neutral">{p.relation}</Badge> : null}
              {p.warmPaths.length ? <Badge tone="teal">Warm path</Badge> : null}
            </span>
            <span className="mt-0.5 block text-xs text-ink-muted">{p.headline}</span>
            <span className="mt-1 block text-xs text-ink">{p.why[0]?.text}</span>
          </button>
        </li>
      ))}
    </ul>
  );

  const email = selected?.email;
  const detail = selected ? (
    <div className="rounded-md border border-line p-5">
      <button
        type="button"
        className="mb-3 text-sm text-ink-muted underline underline-offset-4 lg:hidden"
        onClick={() => setSelectedId(null)}
      >
        Back to people
      </button>
      <h2 className="font-display text-2xl text-ink">
        <Link href={`/contacts/${selected.id}`} className="underline-offset-4 hover:underline">
          {selected.name}
        </Link>
      </h2>
      <p className="text-sm text-ink-muted">{selected.headline}</p>

      <Block title="Why you two should talk" className="mt-4">
        <ul className="space-y-2 text-sm text-ink">
          {selected.contactRank === undefined ? (
            <li className="text-ink-muted">
              Nothing we read ties {selected.name} to this job. Someone who hires for it is a better
              person to write to.
            </li>
          ) : null}
          {selected.why.map((w, i) => (
            <li key={`${w.text}-${i}`}>
              <Claim claim={w} />
            </li>
          ))}
        </ul>
      </Block>
      {selected.talksAbout.length ? (
        <Block title="Talks about" className="mt-4">
          <ul className="space-y-1 text-sm text-ink">
            {selected.talksAbout.map((t, i) => (
              <li key={`${t.text}-${i}`} className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-ink-muted">{ago(t.daysAgo)}</span>
                <span>{t.text}</span>
                <Provenance kind={t.source} />
              </li>
            ))}
          </ul>
        </Block>
      ) : null}
      <Block title="Warm paths" className="mt-4">
        {selected.warmPaths.length ? (
          <ul className="space-y-2 text-sm text-ink">
            {selected.warmPaths.map((w) => {
              const via = (everyone.status === "ready" ? everyone.data : []).find(
                (n) => n.name === w.viaName,
              );
              return (
                <li key={w.viaName}>
                  <span className="font-sans-semibold">
                    {via ? (
                      <Link href={`/contacts/${via.id}`} className="underline underline-offset-4">
                        {w.viaName}
                      </Link>
                    ) : (
                      w.viaName
                    )}
                  </span>{" "}
                  <Badge tone="teal">{w.strength}</Badge> {w.reason} <Provenance kind={w.source} />
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-ink-muted">No warm path found.</p>
        )}
      </Block>
      <div className="mt-5 flex flex-wrap gap-2">
        {selected.warmPaths[0] ? (
          <Button href={`/contacts/${selected.id}/introduce`} variant="quiet" size="sm">
            Ask {selected.warmPaths[0].viaName} for an introduction
          </Button>
        ) : null}
        {selected.email || selected.profileUrl ? (
          <Button href={`/messages/new?person=${selected.id}`} size="sm">
            Write directly
          </Button>
        ) : (
          <p className="text-sm text-ink-muted">
            No email or profile yet. Look up their email below to write to them.
          </p>
        )}
      </div>
      <Block title="Email" className="mt-5">
        {email ? (
          <p className="flex flex-wrap items-center gap-2 text-sm text-ink">
            <span>{email.address}</span>
            <EmailStatusBadge
              status={email.status}
              provider={email.provider}
              checkedAt={email.checkedAt}
              source
            />
          </p>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            {problem?.id === selected.id ? (
              <LookupNote problem={problem.what} name={selected.name} company={company.name} />
            ) : (
              <span className="text-sm text-ink-muted">Not looked up yet.</span>
            )}
            <Button
              variant="quiet"
              size="xs"
              loading={looking === selected.id}
              onClick={() => lookup(selected)}
            >
              Look up email
            </Button>
          </div>
        )}
        <p className="mt-1 text-xs text-ink-muted">Looked up only when you ask. Nothing is sent.</p>
      </Block>
    </div>
  ) : (
    <EmptyBlock title="Pick a person">
      Why you two should talk and any warm path show here.
    </EmptyBlock>
  );

  return <TwoPane list={list} detail={detail} detailOpen={selected !== null} />;
}

export function SignalsTab({ company }: { company: Company }) {
  const kinds: ("All" | Signal["kind"])[] = [
    "All",
    "Funding",
    "Hiring",
    "Product",
    "People",
    "Press",
  ];
  const [kind, setKind] = useState<(typeof kinds)[number]>("All");
  const rows = company.signals
    .filter((s) => kind === "All" || s.kind === kind)
    .sort((a, b) => a.daysAgo - b.daysAgo);
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {kinds.map((k) => (
          <FilterChip key={k} active={kind === k} onClick={() => setKind(k)}>
            {k}
          </FilterChip>
        ))}
      </div>
      {rows.length === 0 ? (
        <div className="mt-4">
          <EmptyBlock
            title={`No ${kind.toLowerCase()} signals`}
            action={
              <Button variant="quiet" size="sm" onClick={() => setKind("All")}>
                Show all signals
              </Button>
            }
          >
            Nothing of this kind was read. That does not mean nothing happened.
          </EmptyBlock>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-line rounded-md border border-line">
          {rows.map((s) => (
            <li key={s.id} className="flex flex-wrap items-start gap-3 px-4 py-3 text-sm">
              <span className="w-24 shrink-0 text-xs text-ink-muted">{dateOf(s.daysAgo)}</span>
              <Badge tone="neutral">{s.kind}</Badge>
              <span className="min-w-0 flex-1 text-ink">
                {s.text} <span className="text-xs text-ink-muted">{s.sourceName}</span>
              </span>
              <Provenance kind={s.source} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function SourcesTab({ company }: { company: Company }) {
  const [flags, setFlags] = useUserState<Record<string, boolean>>(JS_KEYS.incorrect, NO_FLAGS);
  const key = (n: string) => `${company.id}:${n}`;
  return (
    <div className="space-y-6">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[34rem] text-left text-sm">
          <thead className="text-xs text-ink-muted">
            <tr>
              <th className="py-2 pr-3 font-sans-semibold">Source</th>
              <th className="py-2 pr-3 font-sans-semibold">Used for</th>
              <th className="py-2 pr-3 font-sans-semibold">Read</th>
              <th className="py-2 pr-3 font-sans-semibold">State</th>
              <th className="py-2 font-sans-semibold">
                <span className="sr-only">Action</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {company.sources.map((s, i) => (
              <tr key={`${s.name}-${i}`} className="align-top">
                <td className="py-2 pr-3 text-ink">{s.name}</td>
                <td className="py-2 pr-3 text-ink-muted">{s.usedFor}</td>
                <td className="py-2 pr-3 text-ink-muted">{ago(s.readDaysAgo)}</td>
                <td className="py-2 pr-3">
                  <Badge tone={s.state === "Failed" ? "rose" : "neutral"} dot>
                    {s.state}
                  </Badge>
                </td>
                <td className="py-2">
                  {flags[key(s.name)] ? (
                    <span className="text-xs text-ink-muted">
                      Marked as incorrect. It is read again on the next refresh.{" "}
                      <button
                        type="button"
                        className="underline underline-offset-4"
                        onClick={() => setFlags({ ...flags, [key(s.name)]: false })}
                      >
                        Undo
                      </button>
                    </span>
                  ) : (
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => setFlags({ ...flags, [key(s.name)]: true })}
                    >
                      Mark as incorrect
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Block title="Research history">
        <ul className="space-y-1 text-sm text-ink-muted">
          {[...company.sources]
            .sort((a, b) => a.readDaysAgo - b.readDaysAgo)
            .map((s, i) => (
              <li key={`${s.name}-${i}`}>
                {dateOf(s.readDaysAgo)}: {s.state === "Failed" ? "Could not read" : "Read"} {s.name}
                .
              </li>
            ))}
        </ul>
      </Block>
      <QualityBlock company={company} />
    </div>
  );
}
