"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { Screen } from "@/components/composed/screen/Screen";
import { Claim, RowLink } from "@/components/composed/workspace/Claim";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { TwoPane } from "@/components/composed/workspace/TwoPane";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Provenance } from "@/components/ui/Provenance";
import { Tabs } from "@/components/ui/Tabs";
import { Textarea } from "@/components/ui/Textarea";
import { dataSource } from "@/lib/data/flags";
import { ago } from "@/lib/workspace/dates";
import { companyById, personById } from "@/lib/workspace/fixtures";
import {
  GTM_AMPLIFIERS,
  GTM_CHANNELS,
  GTM_CONTENT,
  GTM_FIRST_TEST,
  MARKET_MOVEMENT,
  MARKET_PROBLEMS,
  MARKET_READ,
  PARTNER_ROWS,
  SEGMENTS,
} from "@/lib/workspace/fixtures/founder";
import { useUserState } from "@/lib/workspace/store";

import { LiveResearchPage } from "./live/LiveDiscoverPages";

type View = "market" | "partners" | "gtm";

const VIEWS = [
  { id: "market", label: "Market" },
  { id: "partners", label: "Partnerships" },
  { id: "gtm", label: "Go to market" },
];

const NO_REVIEW: string[] = [];

function Market() {
  return (
    <div className="space-y-8">
      <section>
        <h2 className="font-serif text-xl text-ink">Segments</h2>
        <p className="mt-1 text-sm text-ink-muted">Clinics in Dubai by type, by company count.</p>
        <ul className="mt-3 divide-y divide-line rounded-md border border-line">
          {SEGMENTS.map((seg) => (
            <li key={seg.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-sans-semibold text-ink">
                  {seg.name} <span className="font-sans text-ink-muted">{seg.count} clinics</span>
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                  <Provenance kind={seg.source} />
                  {seg.sourceName}, read {ago(seg.readDaysAgo)}
                </p>
              </div>
              <Button href={`/companies?segment=${seg.id}`} variant="quiet" size="sm">
                Open {seg.name}
              </Button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">Problems they talk about</h2>
        <ul className="mt-3 space-y-3">
          {MARKET_PROBLEMS.map((p) => (
            <li key={p.problem} className="rounded-md border border-line p-4">
              <p className="font-sans-semibold text-ink">{p.problem}</p>
              <p className="mt-1 text-sm text-ink-muted">
                <Claim claim={p.evidence} />
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">Recent movement</h2>
        <ul className="mt-3 divide-y divide-line rounded-md border border-line">
          {MARKET_MOVEMENT.map((m) => (
            <li key={m.text} className="flex flex-wrap items-center justify-between gap-2 p-4">
              <div>
                <p className="text-sm text-ink">{m.text}</p>
                <p className="mt-1 text-xs text-ink-muted">
                  {ago(m.daysAgo)}, {m.sourceName}
                </p>
              </div>
              <Provenance kind={m.source} />
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-md bg-surface-raised p-4">
        <h2 className="flex flex-wrap items-center gap-2 font-sans-semibold text-ink">
          Inroad&apos;s read <Provenance kind="inferred" />
        </h2>
        <p className="mt-2 text-sm text-ink">{MARKET_READ.text}</p>
        <p className="mt-1 text-xs text-ink-muted">
          {MARKET_READ.confidence} confidence. A read, not a fact.
        </p>
      </section>
    </div>
  );
}

function Partners() {
  const [selected, setSelected] = useState<string | null>(null);
  const [texts, setTexts] = useState<Record<string, { text: string; alt: boolean }>>({});
  const [review, setReview] = useUserState<string[]>("fd:partnerReview", NO_REVIEW);

  const row = PARTNER_ROWS.find((r) => r.companyId === selected) ?? null;
  const company = row ? companyById(row.companyId) : null;
  const current = row ? (texts[row.companyId] ?? { text: row.draft.body, alt: false }) : null;

  const list = (
    <ul className="divide-y divide-line rounded-md border border-line">
      {PARTNER_ROWS.map((r) => {
        const c = companyById(r.companyId);
        const active = r.companyId === selected;
        return (
          <li key={r.companyId}>
            <button
              type="button"
              onClick={() => setSelected(r.companyId)}
              aria-current={active}
              className={`block w-full p-4 text-left hover:bg-surface-raised ${active ? "bg-surface-raised" : ""}`}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="font-sans-semibold text-ink">{c?.name}</span>
                <Badge tone="neutral">{r.tag}</Badge>
              </span>
              <span className="mt-1 block text-sm text-ink-muted">{c?.oneLiner}</span>
              <span className="mt-2 block text-xs">
                <Claim claim={r.why} />
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  const detail =
    row && company && current ? (
      <div className="rounded-md border border-line p-5">
        <button
          type="button"
          className="mb-3 text-sm text-ink-muted underline underline-offset-4 lg:hidden"
          onClick={() => setSelected(null)}
        >
          Back to partners
        </button>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl text-ink">{company.name}</h2>
          <RowLink href={`/companies/${company.id}`}>Open company</RowLink>
        </div>
        <p className="mt-1 text-sm text-ink-muted">{company.inShort}</p>
        <h3 className="mt-5 font-sans-semibold text-ink">Draft</h3>
        <p className="mt-1 text-xs text-ink-muted">
          This draft names no customers, because you have none yet. Nothing is sent until you
          approve it.
        </p>
        <div className="mt-3 space-y-3">
          <Field label="Subject" htmlFor="p-subject">
            <Input id="p-subject" defaultValue={row.draft.subject} key={`${row.companyId}-s`} />
          </Field>
          <Field label="Message" htmlFor="p-body">
            <Textarea
              id="p-body"
              className="min-h-48"
              value={current.text}
              onChange={(e) =>
                setTexts({ ...texts, [row.companyId]: { ...current, text: e.target.value } })
              }
            />
          </Field>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            variant="quiet"
            size="sm"
            onClick={() =>
              setTexts({
                ...texts,
                [row.companyId]: {
                  alt: !current.alt,
                  text: current.alt ? row.draft.body : row.draft.alt,
                },
              })
            }
          >
            Regenerate
          </Button>
          <Button
            size="sm"
            disabled={review.includes(row.companyId)}
            onClick={() => setReview([...review, row.companyId])}
          >
            {review.includes(row.companyId) ? "In your review list" : "Review"}
          </Button>
        </div>
        {review.includes(row.companyId) ? (
          <p role="status" className="mt-3 text-sm text-ink">
            Added to your review list. <RowLink href="/messages/review">Open review</RowLink>
          </p>
        ) : null}
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4 text-sm">
          <span className="text-ink-muted">People there:</span>
          {company.peopleIds.map((id) => {
            const p = personById(id);
            return p ? (
              <Link key={id} href={`/contacts/${id}`} className="underline underline-offset-4">
                {p.name}
              </Link>
            ) : null;
          })}
        </div>
      </div>
    ) : (
      <div className="rounded-md border border-dashed border-line-strong p-8 text-center text-sm text-ink-muted">
        Pick a company to see a draft.
      </div>
    );

  return (
    <div>
      <p className="mb-4 text-sm text-ink-muted">Companies that serve the same buyers as you.</p>
      <TwoPane list={list} detail={detail} detailOpen={selected !== null} />
    </div>
  );
}

function Gtm() {
  return (
    <div className="space-y-8">
      <section>
        <h2 className="font-serif text-xl text-ink">Channels</h2>
        <div className="mt-3 overflow-x-auto rounded-md border border-line">
          <table className="w-full text-left text-sm">
            <thead className="text-2xs uppercase tracking-wide text-ink-muted">
              <tr>
                <th className="px-4 py-2 font-sans-medium">Channel</th>
                <th className="px-4 py-2 font-sans-medium">Evidence</th>
                <th className="px-4 py-2 font-sans-medium">Worth trying</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {GTM_CHANNELS.map((c) => (
                <tr key={c.channel}>
                  <td className="px-4 py-3 text-ink">{c.channel}</td>
                  <td className="px-4 py-3 text-ink-muted">
                    <Claim claim={c.evidence} />
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={c.worth === "Yes" ? "success" : "neutral"}>{c.worth}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">Content opportunities</h2>
        <ul className="mt-3 space-y-2">
          {GTM_CONTENT.map((c) => (
            <li key={c.text} className="rounded-md border border-line p-4 text-sm text-ink">
              <Claim claim={c} />
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">People who could amplify</h2>
        <ul className="mt-3 divide-y divide-line rounded-md border border-line">
          {GTM_AMPLIFIERS.map((a) => {
            const p = personById(a.personId);
            return (
              <li
                key={a.personId}
                className="flex flex-wrap items-center justify-between gap-3 p-4"
              >
                <div>
                  <p className="font-sans-semibold text-ink">{p?.name}</p>
                  <p className="text-sm text-ink-muted">
                    <Claim claim={a.why} />
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button href={`/contacts/${a.personId}`} variant="quiet" size="xs">
                    View
                  </Button>
                  <Button href={`/messages/new?person=${a.personId}`} size="xs">
                    Write
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="rounded-md bg-surface-raised p-4">
        <h2 className="flex flex-wrap items-center gap-2 font-sans-semibold text-ink">
          Suggested first test <Provenance kind="inferred" />
        </h2>
        <p className="mt-2 text-sm text-ink">{GTM_FIRST_TEST.text}</p>
        <Button href="/companies?segment=dental" variant="quiet" size="sm" className="mt-3">
          Open the dental clinics
        </Button>
      </section>
    </div>
  );
}

function ResearchBody() {
  const params = useSearchParams();
  const router = useRouter();
  const raw = params.get("view");
  const view: View = raw === "partners" || raw === "gtm" ? raw : "market";

  return (
    <div>
      <PageTitle title="Research" sub="The market around your product, read from public sources." />
      <div className="mb-6">
        <Tabs
          variant="underline"
          items={VIEWS}
          activeId={view}
          onChange={(id) => router.replace(`/research?view=${id}`)}
        />
      </div>
      {view === "market" ? <Market /> : view === "partners" ? <Partners /> : <Gtm />}
    </div>
  );
}

export function FounderResearch() {
  if (dataSource("founder") === "live") return <LiveResearchPage />;
  return (
    <Screen what="your research">
      <Suspense>
        <ResearchBody />
      </Suspense>
    </Screen>
  );
}
