"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { FindEmail } from "@/components/composed/journeys/people/FindEmail";
import { EvidenceChip } from "@/components/composed/outreach/EvidenceChip";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Menu, type MenuItem } from "@/components/ui/Menu";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { actionError, setContacted, setNotRelevant } from "@/lib/data/meet-people";
import {
  EMAIL_STATUS_LABEL,
  FIT_BAND_LABEL,
  FIT_RESULT_LABEL,
  NO_FIT_DETAILS,
  cleanQuote,
  fitBand,
  fitRows,
  hostOf,
  isInTouch,
  isNotRelevant,
  seenOn,
  wayIn,
  type FitBand,
  type FitResult,
} from "@/lib/data/meet-people-view";

const BAND_TONE: Record<FitBand, BadgeTone> = {
  strong: "success",
  good: "teal",
  possible: "neutral",
};

function FitMark({ result }: { result: FitResult }) {
  const mark =
    result === "match" ? (
      <Ic n="check" size="s" />
    ) : result === "no" ? (
      <Ic n="x" size="s" />
    ) : (
      <span aria-hidden="true" className="font-sans-semibold">
        {result === "partial" ? "½" : "?"}
      </span>
    );
  return (
    <span className="inline-flex w-4 shrink-0 justify-center text-ink">
      {mark}
      <span className="sr-only">{FIT_RESULT_LABEL[result]}</span>
    </span>
  );
}

/** Everything behind the score and the page that names the person: closed until asked for. */
function Details({ person, goalId, open }: { person: MeetPerson; goalId?: string; open: boolean }) {
  const rows = fitRows(person);
  const way = wayIn(person);
  const sources = person.sources ?? [];
  return (
    <details open={open} className="group mt-2">
      <summary className="inline-flex cursor-pointer list-none items-center gap-1 text-xs text-ink-muted hover:text-ink">
        <span className="transition-transform duration-fast group-open:rotate-90" aria-hidden>
          <Ic n="chev" size="s" />
        </span>
        <span className="group-open:hidden">Why this fit, sources and contact</span>
        <span className="hidden group-open:inline">Hide details</span>
      </summary>
      <div className="mt-3 grid gap-4 border-l-2 border-line pl-4 text-sm">
        <section aria-label="Why this fit">
          <p className="text-xs font-sans-semibold uppercase tracking-wide text-ink-muted">
            Why this fit{person.fit != null ? ` · ${person.fit} of 100` : ""}
          </p>
          {rows.length ? (
            <ul className="mt-2 grid gap-1.5">
              {rows.map((row) => (
                <li key={row.criterion} className="flex items-start gap-2">
                  <FitMark result={row.result} />
                  <span className="min-w-0 flex-1 text-ink">
                    <span className="font-sans-semibold">{row.criterion}</span>
                    <span className="text-ink-muted"> · {row.evidence}</span>
                  </span>
                  <span className="tabular-nums text-ink-muted">{row.points} pts</span>
                </li>
              ))}
            </ul>
          ) : person.fit != null ? (
            <p className="mt-1 text-ink-muted">{NO_FIT_DETAILS}</p>
          ) : null}
        </section>

        {sources.length ? (
          <section aria-label={`Where ${person.name} is named`}>
            <p className="text-xs font-sans-semibold uppercase tracking-wide text-ink-muted">
              Named on
            </p>
            <ul className="mt-2 grid gap-2">
              {sources.map((source) => {
                const quote = cleanQuote(source.quote, person.name);
                const date = seenOn(source.seen_at);
                return (
                  <li key={source.url} className="text-ink-muted">
                    <TextLink href={source.url} external>
                      {hostOf(source.url)}
                    </TextLink>
                    {date ? ` · read ${date}` : ""}
                    {quote ? <q className="mt-0.5 block text-ink">{quote}</q> : null}
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        <section aria-label="How to reach them">
          <p className="text-xs font-sans-semibold uppercase tracking-wide text-ink-muted">
            Reach them
          </p>
          <div className="mt-2 grid gap-2">
            {way.kind === "email" ? (
              <p className="flex flex-wrap items-center gap-2 text-ink">
                <TextLink href={`mailto:${way.value}`}>{way.value}</TextLink>
                <Badge
                  tone={
                    way.status === "published" || way.status === "verified" ? "success" : "warning"
                  }
                >
                  {EMAIL_STATUS_LABEL[way.status] ?? way.status}
                </Badge>
              </p>
            ) : null}
            {way.kind === "profile" ? (
              <p>
                <TextLink href={way.url} external>
                  {way.label}
                </TextLink>
              </p>
            ) : null}
            {way.kind !== "email" && goalId ? (
              <FindEmail goalId={goalId} personId={person.id} />
            ) : null}
          </div>
        </section>
      </div>
    </details>
  );
}

/** The one thing to do with this person, on the right of their name, and the rest behind a menu. */
function Actions({ person, goalId }: { person: MeetPerson; goalId: string | undefined }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const turnedDown = isNotRelevant(person);
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (caught) {
      setError(actionError(caught));
    } finally {
      setBusy(false);
    }
  };
  const items: MenuItem[] = [
    ...(goalId && !turnedDown && !isInTouch(person)
      ? [
          {
            key: "contacted",
            label: <>Mark as contacted</>,
            onSelect: () => void run(() => setContacted(goalId, person.id)),
          },
        ]
      : []),
    ...(goalId
      ? [
          {
            key: "relevance",
            label: <>{turnedDown ? "Bring back" : "Not relevant"}</>,
            onSelect: () => void run(() => setNotRelevant(goalId, person.id, !turnedDown)),
          },
        ]
      : []),
    {
      key: "open",
      label: <>Open their page</>,
      onSelect: () => router.push(`/contacts/${person.id}`),
    },
  ];
  return (
    <>
      <div className="flex shrink-0 items-center gap-1.5">
        {turnedDown ? (
          goalId ? (
            <Button
              size="xs"
              variant="quiet"
              disabled={busy}
              onClick={() => void run(() => setNotRelevant(goalId, person.id, false))}
            >
              Bring back
            </Button>
          ) : null
        ) : (
          <Button href={`/messages/new?person=${person.id}`} size="xs">
            {isInTouch(person) ? "Open conversation" : "Write to them"}
          </Button>
        )}
        <Menu
          label={`More for ${person.name}`}
          items={items}
          size="compact"
          trigger={<span aria-hidden>⋯</span>}
        />
      </div>
      {error ? (
        <div className="basis-full">
          <Notice>{error}</Notice>
        </div>
      ) : null}
    </>
  );
}

/** One person on one row: who, how well they fit and the next step at the top, why behind a tap. */
export function MeetPersonCard({
  person,
  goalId,
  detail = false,
}: {
  person: MeetPerson;
  goalId?: string;
  detail?: boolean;
}) {
  const role = [person.title, person.org].filter(Boolean).join(" at ");
  const band = fitBand(person.fit);
  const turnedDown = isNotRelevant(person);
  return (
    <li className={`px-4 py-4 sm:px-5 ${turnedDown ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
        <Avatar name={person.name} />
        <div className="min-w-0 flex-1 basis-56">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            {detail ? (
              <p className="text-base font-sans-semibold text-ink">{person.name}</p>
            ) : (
              <Link
                href={`/contacts/${person.id}`}
                className="text-base font-sans-semibold text-ink underline-offset-4 hover:underline"
              >
                {person.name}
              </Link>
            )}
            {person.is_new ? <Badge tone="amber">New</Badge> : null}
            {isInTouch(person) ? <Badge tone="teal">In touch</Badge> : null}
            <EvidenceChip evidence={person.evidence} />
            {turnedDown ? <Badge tone="neutral">Not relevant</Badge> : null}
          </div>
          {role || person.place ? (
            <p className="text-sm text-ink-muted">
              {[role, person.place].filter(Boolean).join(" · ")}
            </p>
          ) : null}
        </div>
        {band && person.fit != null ? (
          <span className="flex h-8 shrink-0 items-center">
            <Badge tone={BAND_TONE[band]}>
              {FIT_BAND_LABEL[band]} · {person.fit}
            </Badge>
          </span>
        ) : null}
        <Actions person={person} goalId={goalId} />
      </div>
      <div className="sm:pl-[3.25rem]">
        {person.why ? <p className="mt-1.5 text-sm text-ink">{person.why}</p> : null}
        <Details person={person} goalId={goalId} open={detail} />
      </div>
    </li>
  );
}
