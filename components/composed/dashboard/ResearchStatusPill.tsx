"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Eyebrow } from "@/components/ui/Eyebrow";
import { Notice } from "@/components/ui/Notice";
import { useMatchResearchProgress } from "@/hooks/useMatchResearchProgress";
import { useResearchRuns } from "@/lib/research-runs";

const TOAST_MS = 8000;

export function ResearchStatusPill() {
  const { runs } = useResearchRuns();
  const match = useMatchResearchProgress();
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (match.landed === 0) return;
    setToast(
      match.done >= match.total
        ? `All ${match.total} companies are researched.`
        : `Another company is researched: ${match.done} of ${match.total} done.`,
    );
    const timer = window.setTimeout(() => setToast(null), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [match.landed, match.done, match.total]);

  const manual = runs.filter((r) => r.state === "pending").length;
  const label = match.active
    ? `Researching ${match.done} of ${match.total} companies`
    : manual > 0
      ? `Researching ${manual > 1 ? `${manual} companies` : "1 company"}`
      : null;

  return (
    <>
      {label ? (
        <Link
          href={match.active ? "/companies" : "/research"}
          className="hidden h-10 shrink-0 items-center rounded-full bg-signal-amber-subtle px-4 transition-colors duration-fast hover:bg-signal-amber-subtle/70 md:inline-flex"
        >
          <Eyebrow as="span" dot="live">
            {label}
          </Eyebrow>
        </Link>
      ) : null}
      {toast ? (
        <div role="status" className="fixed bottom-6 right-6 z-50 max-w-sm">
          <Link href="/companies">
            <Notice tone="success" boxed>
              {toast}
            </Notice>
          </Link>
        </div>
      ) : null}
    </>
  );
}
