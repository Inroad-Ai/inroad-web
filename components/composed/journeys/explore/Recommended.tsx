"use client";

import Link from "next/link";

import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import { useRelatedIndustries } from "@/lib/data/explore";

/** Industries close to the goal's, from the companies and words they share. */
export function Recommended({ goal }: { goal: { slug: string; name: string } }) {
  const related = useRelatedIndustries(goal.slug);
  if (related.status === "loading") return <Skeleton className="h-28 rounded-card" />;
  if (related.status === "error" || related.data.length === 0) return null;
  return (
    <Panel title="Recommended for you">
      <p className="text-sm text-ink-muted">Close to {goal.name}, your goal.</p>
      <ul className="mt-2">
        {related.data.map((r) => (
          <li key={r.slug} className="border-t border-line first:border-t-0">
            <Link href={`/explore/${r.slug}`} className="group block py-2.5 text-sm">
              <span className="block font-sans-semibold text-ink group-hover:underline group-hover:underline-offset-4">
                {r.name}
              </span>
              <span className="line-clamp-2 text-ink-muted">{r.blurb}</span>
              <span className="block text-xs text-ink-muted">{r.why}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
