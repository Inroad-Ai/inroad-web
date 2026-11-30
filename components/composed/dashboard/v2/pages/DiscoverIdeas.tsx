"use client";

import Link from "next/link";
import { useState } from "react";

import { groupQueries } from "@/lib/discover-queries";
import type { DiscoverQuery } from "@/lib/api-client/client";
import { Notice } from "@/components/ui/Notice";

import { Ic, Section } from "../kit";

const LINE = "1px solid rgb(var(--color-line))";

/** Catalog search ideas: one category tab at a time, shown as a card grid. */
export function DiscoverIdeas({
  queries,
  loading,
  error,
}: {
  queries: DiscoverQuery[];
  loading: boolean;
  error: string | null;
}) {
  const groups = groupQueries(queries);
  const [picked, setPicked] = useState<string | null>(null);
  const current = groups.find((group) => group.category === picked) ?? groups[0];

  return (
    <Section title="Start from a search idea" style={{ marginTop: 36 }}>
      {loading ? (
        <p className="sm muted">Loading search ideas...</p>
      ) : error ? (
        <Notice boxed>{error}</Notice>
      ) : !current ? (
        <p className="sm muted">No search ideas yet.</p>
      ) : (
        <>
          <div role="tablist" className="row wrap" style={{ gap: 8, marginBottom: 14 }}>
            {groups.map((group) => {
              const on = group.category === current.category;
              return (
                <button
                  key={group.category}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setPicked(group.category)}
                  className={on ? "btn p sm" : "btn sm"}
                >
                  {group.title}
                  <span className="xs" style={{ opacity: 0.6, marginLeft: 6 }}>
                    {group.queries.length}
                  </span>
                </button>
              );
            })}
          </div>
          <div
            style={{
              display: "grid",
              gap: 10,
              gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
            }}
          >
            {current.queries.map((query) => (
              <Link
                key={query.slug}
                href={`/research/results?slug=${encodeURIComponent(query.slug)}`}
                className="row"
                style={{ gap: 10, padding: "12px 14px", border: LINE, borderRadius: 12 }}
              >
                <span className="m" style={{ flex: 1, minWidth: 0 }}>
                  {query.label}
                </span>
                <span className="faint">
                  <Ic n="chev" size="s" />
                </span>
              </Link>
            ))}
          </div>
        </>
      )}
    </Section>
  );
}
