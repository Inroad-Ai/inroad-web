"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Badge } from "@/components/ui/Badge";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextLink } from "@/components/ui/TextLink";
import { useExploreIndustries, useExploreSearches } from "@/lib/data/explore";

import { ContinueRow, WhereFrom } from "./ContinueRow";
import { useSaved } from "./hooks";

const TOP = 6;
const ROW =
  "flex items-center justify-between gap-3 border-t border-line py-2 text-sm first:border-t-0";

/** Searches that are still being built. They open from the Explore page. */
function BeingPrepared({ except }: { except?: string }) {
  const searches = useExploreSearches();
  const waiting =
    searches.status === "ready" ? searches.data.filter((s) => !s.ready && s.name !== except) : [];
  if (waiting.length === 0) return null;
  return (
    <Panel title="Being prepared" action={<TextLink href="/explore">See progress</TextLink>}>
      <ul>
        {waiting.map((s) => (
          <li key={s.id} className={ROW}>
            <span className="min-w-0 truncate text-ink">{s.name}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function SavedLine() {
  const { counts, status, message, reload } = useSaved();
  if (status === "error")
    return <ErrorBlock what="your saved list" message={message} onRetry={reload} />;
  return (
    <Panel title="Saved" action={<TextLink href="/saved">Open saved</TextLink>}>
      <p className="text-sm text-ink-muted">
        {status === "loading"
          ? "Loading your saved list"
          : counts.total
            ? `${counts.companies} companies, ${counts.people} people`
            : "Press Save on a company or a person and it shows here."}
      </p>
    </Panel>
  );
}

/** Home's side column: what is on its way, the largest industries, and where the person left off. */
export function HomeSide({
  goalSlug,
  preparing,
  goalName,
}: {
  goalSlug?: string;
  /** The goal's industry while it is being built. */
  preparing?: ReactNode;
  goalName?: string;
}) {
  const industries = useExploreIndustries();
  return (
    <>
      {preparing}
      <BeingPrepared except={goalName} />
      {industries.status === "loading" ? (
        <Skeleton className="h-64 rounded-card" />
      ) : industries.status === "error" ? (
        <ErrorBlock
          what="the industries"
          message={industries.message}
          onRetry={industries.reload}
        />
      ) : (
        <Panel
          title="Industries"
          action={
            <TextLink href="/explore">
              {industries.data.length ? `All ${industries.data.length}` : "Search for one"}
            </TextLink>
          }
        >
          {industries.data.length ? (
            <ul>
              {[...industries.data]
                .sort((a, b) => b.companiesTotal - a.companiesTotal)
                .slice(0, TOP)
                .map((i) => (
                  <li
                    key={i.slug}
                    className="flex items-center justify-between gap-3 border-t border-line text-sm first:border-t-0"
                  >
                    <Link
                      href={`/explore/${i.slug}`}
                      className="min-w-0 flex-1 truncate py-2 text-ink hover:underline touch:py-3 hover:underline-offset-4"
                    >
                      {i.name}
                    </Link>
                    {i.slug === goalSlug ? <Badge tone="teal">Your goal</Badge> : null}
                  </li>
                ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-muted">Search for an industry and we prepare it.</p>
          )}
        </Panel>
      )}
      <ContinueRow />
      <SavedLine />
      <WhereFrom />
    </>
  );
}
