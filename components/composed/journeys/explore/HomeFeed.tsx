"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

import { FilterChip } from "@/components/composed/journeys/company/parts";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Av, Ic } from "@/components/ui/kit";
import { Skeleton } from "@/components/ui/Skeleton";
import { safeHref } from "@/lib/safe-href";
import { useExploreFeed, useExploreMoves, type ExploreFeedMove } from "@/lib/data/explore";

import { useFollows, useSaved } from "./hooks";

const KIND_TONE: Partial<Record<string, BadgeTone>> = { Funding: "amber", Hiring: "teal" };
const FILTERS = ["All", "Funding", "Hiring", "Launches"] as const;
type Filter = (typeof FILTERS)[number];
const GOAL_SIZE = 5;
const PAGE = 8;

const dayOf = (daysAgo: number) =>
  daysAgo <= 0
    ? "Today"
    : daysAgo === 1
      ? "Yesterday"
      : new Date(Date.now() - daysAgo * 86_400_000).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
        });

const initials = (name: string) =>
  name
    .replace(/,?\s+(inc|llc|ltd)\.?$/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

/** "GridPoint, Inc. raised …" -> "GridPoint, Inc." when the headline starts with it. */
const companyOf = (m: ExploreFeedMove) => {
  const host = m.domain?.replace(/^www\./, "") ?? "";
  const words = m.text.split(" ");
  const verb = words.findIndex((w) => /^(raised|posted|launched|added|hired|opened)$/.test(w));
  return verb > 0 ? words.slice(0, verb).join(" ") : host;
};

/** One colour per company, so it looks the same on every row. */
const colourOf = (name: string) =>
  ([...name].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % 6) + 1;

function Row({ move, industry }: { move: ExploreFeedMove; industry: boolean }) {
  const company = companyOf(move);
  const source = safeHref(move.sourceUrl);
  const lead = company && move.text.startsWith(company);
  const meta: ReactNode[] = [];
  if (!lead && company) meta.push(company);
  if (industry)
    meta.push(
      <Link
        key="industry"
        href={`/explore/${move.industrySlug}/moving`}
        className="hover:text-ink hover:underline hover:underline-offset-4"
      >
        {move.industryName}
      </Link>,
    );
  if (move.because) meta.push(move.because);
  return (
    <li className="flex items-start gap-3 border-t border-line py-3">
      <span className="hidden w-16 shrink-0 pt-1 text-xs text-ink-muted sm:block">
        {dayOf(move.daysAgo)}
      </span>
      <Av i={initials(company) || "?"} c={colourOf(company)} size="xs" />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-ink">
          {lead ? (
            <>
              <span className="font-sans-semibold">{company}</span>
              {move.text.slice(company.length)}
            </>
          ) : (
            move.text
          )}
        </p>
        <p className="mt-0.5 truncate text-xs text-ink-muted">
          <span className="sm:hidden">{dayOf(move.daysAgo)} · </span>
          {meta.length
            ? meta.map((m, i) => (
                <span key={i}>
                  {i ? " · " : ""}
                  {m}
                </span>
              ))
            : "Public source"}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <Badge tone={KIND_TONE[move.kind] ?? "neutral"}>{move.kind}</Badge>
        {source ? (
          <a
            href={source}
            target="_blank"
            rel="noreferrer noopener"
            aria-label={`Read: ${move.text}`}
            className="flex min-h-6 items-center gap-1 text-xs font-sans-semibold text-ink-muted hover:text-ink"
          >
            Read
            <Ic n="arrow" size="s" />
          </a>
        ) : null}
      </div>
    </li>
  );
}

function Group({
  dot,
  title,
  note,
  children,
}: {
  dot?: "teal" | "amber";
  title: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <div className="mt-6">
      <h3 className="mb-1 flex items-center gap-2 text-sm font-sans-semibold text-ink">
        {dot ? (
          <span
            aria-hidden
            className={`h-2 w-2 rounded-full ${dot === "teal" ? "bg-signal-teal" : "bg-signal-amber"}`}
          />
        ) : null}
        {title}
        {note ? <span className="font-sans-medium text-ink-muted">{note}</span> : null}
      </h3>
      {children}
    </div>
  );
}

/** Home's news: the goal's industry first, then what the person follows, then the newest. */
export function HomeFeed({ goal }: { goal?: { slug: string; name: string } }) {
  const { follows } = useFollows();
  const { counts } = useSaved();
  const feed = useExploreFeed(`${follows.length}:${counts.total}`);
  const [filter, setFilter] = useState<Filter>("All");
  const [shown, setShown] = useState(PAGE);
  const keep = (m: ExploreFeedMove) => filter === "All" || m.kind === filter;

  return (
    <section aria-labelledby="whats-new">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="whats-new" className="font-serif text-2xl text-ink">
            What&apos;s new
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Funding, hiring and launches from the last 30 days.
          </p>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter news">
          {FILTERS.map((f) => (
            <FilterChip key={f} active={filter === f} onClick={() => setFilter(f)}>
              {f}
            </FilterChip>
          ))}
        </div>
      </div>

      {feed.status === "loading" ? (
        <div className="mt-6 grid gap-3">
          <Skeleton className="h-14 rounded-md" />
          <Skeleton className="h-14 rounded-md" />
          <Skeleton className="h-14 rounded-md" />
        </div>
      ) : feed.status === "error" ? (
        <div className="mt-6">
          <ErrorBlock what="the news" message={feed.message} onRetry={feed.reload} />
        </div>
      ) : (
        (() => {
          const items = feed.data.items.filter(keep);
          const newest = feed.data.newest.filter((m) => keep(m) && m.industrySlug !== goal?.slug);
          return (
            <>
              {goal ? (
                <GoalNews industry={goal} keep={keep} skip={new Set(items.map((m) => m.id))} />
              ) : null}
              {items.length ? (
                <Group
                  dot="amber"
                  title="From what you follow"
                  note={`${feed.data.following} followed or saved`}
                >
                  <ul>
                    {items.map((m) => (
                      <Row key={`${m.industrySlug}:${m.id}`} move={m} industry />
                    ))}
                  </ul>
                </Group>
              ) : null}
              <Group title="Across industries">
                {newest.length ? (
                  <>
                    <ul>
                      {newest.slice(0, shown).map((m) => (
                        <Row key={`${m.industrySlug}:${m.id}`} move={m} industry />
                      ))}
                    </ul>
                    {newest.length > shown ? (
                      <Button
                        variant="ghost"
                        size="xs"
                        className="mt-2"
                        onClick={() => setShown((s) => s + PAGE)}
                      >
                        Show more
                      </Button>
                    ) : null}
                  </>
                ) : (
                  <p className="border-t border-line py-3 text-sm text-ink-muted">
                    {filter !== "All"
                      ? "Nothing of this kind in the last 30 days."
                      : "No news in the last 30 days."}
                  </p>
                )}
              </Group>
              {feed.data.following === 0 ? (
                <p className="mt-4 flex items-center gap-2 text-sm text-ink-muted">
                  <Ic n="star" size="s" />
                  Follow a person or save a company, and their news shows here first.
                </p>
              ) : null}
            </>
          );
        })()
      )}
    </section>
  );
}

function GoalNews({
  industry,
  keep,
  skip,
}: {
  industry: { slug: string; name: string };
  keep: (m: ExploreFeedMove) => boolean;
  skip: Set<string>;
}) {
  const moves = useExploreMoves(industry.slug);
  if (moves.status === "loading") return <Skeleton className="mt-6 h-28 rounded-md" />;
  if (moves.status === "error")
    return (
      <Group dot="teal" title={`In ${industry.name}`} note="your goal">
        <ErrorBlock
          what={`the news about ${industry.name}`}
          message={moves.message}
          onRetry={moves.reload}
        />
      </Group>
    );
  const items = (moves.status === "ready" ? (moves.data ?? []) : [])
    .map<ExploreFeedMove>((m) => ({
      ...m,
      industrySlug: industry.slug,
      industryName: industry.name,
    }))
    .filter((m) => keep(m) && !skip.has(m.id))
    .slice(0, GOAL_SIZE);
  return (
    <Group dot="teal" title={`In ${industry.name}`} note="your goal">
      {items.length ? (
        <ul>
          {items.map((m) => (
            <Row key={m.id} move={m} industry={false} />
          ))}
        </ul>
      ) : (
        <p className="border-t border-line py-3 text-sm text-ink-muted">
          No current news about {industry.name} in the last 30 days.{" "}
          <Link
            href={`/explore/${industry.slug}/moving`}
            className="font-sans-semibold text-ink underline underline-offset-4"
          >
            See what is moving
          </Link>
        </p>
      )}
    </Group>
  );
}
