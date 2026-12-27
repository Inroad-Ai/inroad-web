"use client";

import { Skeleton } from "@/components/ui/Skeleton";
import { TextLink } from "@/components/ui/TextLink";
import { useEvidence } from "@/lib/data/evidence";
import { hostOf, seenOn } from "@/lib/data/meet-people-view";
import { safeHref } from "@/lib/safe-href";

export function EvidenceColumn({ personId, name }: { personId: string; name?: string }) {
  const state = useEvidence(personId);
  const first = name?.split(" ")[0];
  const facts = state.status === "ready" ? (state.data.facts ?? []) : [];

  return (
    <section className="grid content-start gap-3">
      <h2 className="text-base font-sans-semibold text-ink">
        {first ? `What we know about ${first}` : "What we found"}
      </h2>
      {state.status === "loading" ? (
        <>
          <Skeleton className="h-24 w-full rounded-md" />
          <Skeleton className="h-24 w-full rounded-md" />
        </>
      ) : facts.length === 0 ? (
        <p className="text-sm text-ink-muted">Nothing we can quote about them yet.</p>
      ) : (
        facts.map((fact, index) => {
          const href = safeHref(fact.source_url);
          const date = seenOn(fact.seen_at);
          return (
            <article key={fact.id} className="rounded-card border border-line p-4 text-sm">
              <span className="rounded-full bg-accent-subtle px-2 py-0.5 text-xs text-accent">
                P{index + 1}
              </span>
              <p className="mt-2 break-words text-ink">
                {/* A title or headline is a label about them, not words copied from a page. */}
                {fact.quotable && fact.kind !== "bio" ? `“${fact.text}”` : fact.text}
              </p>
              {href ? (
                <p className="mt-2 text-xs text-ink-muted">
                  <TextLink href={href} external>
                    {hostOf(href)}
                  </TextLink>
                  {date ? ` · read ${date}` : ""}
                </p>
              ) : null}
            </article>
          );
        })
      )}
    </section>
  );
}
