"use client";

import { useEffect, useRef } from "react";

import { LiveSteps, type LiveStep } from "@/components/composed/progress/LiveSteps";
import { useProductRead, type ProductRef } from "@/lib/data/founder";
import type { ProductReadRun } from "@/lib/api-client/client";

const bare = (site: string) => site.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** Onboarding's site read for a founder with a website. It stops when the read ends and
 * hands the result on, so the founder checks the product before any search starts. */
export function StepReading({
  target,
  website,
  onRead,
}: {
  target: ProductRef;
  website: string;
  onRead: (read: ProductReadRun | null) => void;
}) {
  const read = useProductRead(target);
  const latest = read.status === "ready" ? read.data : null;
  const failed = read.status === "error" || latest?.status === "failed";
  const done = latest?.status === "completed";

  const left = useRef(false);
  useEffect(() => {
    if ((!done && !failed) || left.current) return;
    left.current = true;
    onRead(done ? latest : null);
  }, [done, failed, latest, onRead]);

  const pages = latest?.pages?.length ?? 0;
  const steps: LiveStep[] = [
    {
      label: `Reading ${bare(latest?.website ?? website)}`,
      state: done ? "done" : failed ? "failed" : "running",
      detail: done
        ? `${pages} ${pages === 1 ? "page" : "pages"} read`
        : "Home, pricing and customer pages. About a minute.",
    },
  ];

  return (
    <div>
      <h1 className="text-balance text-3xl font-sans-bold tracking-tight text-ink">
        Reading your website
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        Next you check what we found, then we start looking for customers.
      </p>
      <div className="mt-8 rounded-card border border-line bg-surface p-5 shadow-sm">
        <LiveSteps title="Reading your site" steps={steps} working={!done && !failed} />
      </div>
    </div>
  );
}
