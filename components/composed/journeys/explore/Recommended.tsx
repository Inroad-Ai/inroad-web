"use client";

import Link from "next/link";

import { Skeleton } from "@/components/ui/Skeleton";
import { Ic } from "@/components/ui/kit";
import { useRelatedIndustries } from "@/lib/data/explore";

/** Industries close to the goal's, from the companies and words they share. */
export function Recommended({ goal }: { goal: { slug: string; name: string } }) {
  const related = useRelatedIndustries(goal.slug);
  if (related.status === "loading") return <Skeleton className="h-28 rounded-lg" />;
  if (related.status === "error" || related.data.length === 0) return null;
  return (
    <section aria-labelledby="recommended">
      <h2 id="recommended" className="font-serif text-xl text-ink">
        Recommended for you
      </h2>
      <p className="mt-1 text-sm text-ink-muted">Close to {goal.name}, your goal.</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {related.data.map((r) => (
          <li key={r.slug}>
            <Link
              href={`/explore/${r.slug}`}
              className="group flex h-full flex-col rounded-lg border border-line bg-surface p-4 transition-colors duration-fast hover:border-line-strong"
            >
              <span className="flex items-center justify-between gap-2 font-sans-semibold text-ink">
                {r.name}
                <span className="text-ink-muted group-hover:text-ink">
                  <Ic n="arrow" size="s" />
                </span>
              </span>
              <span className="mt-1 line-clamp-2 text-sm text-ink-muted">{r.blurb}</span>
              <span className="mt-auto pt-3 text-xs text-signal-teal">{r.why}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
