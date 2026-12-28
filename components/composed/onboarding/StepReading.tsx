"use client";

import { useEffect, useRef } from "react";

import { CompaniesSoFar } from "@/components/composed/journeys/founder/results/CompaniesSoFar";
import { WhatWeDo } from "@/components/composed/journeys/founder/results/WhatWeDo";
import { WhatWeKnow } from "@/components/composed/journeys/founder/results/WhatWeKnow";
import { Spinner } from "@/components/ui/Spinner";
import { useProductRead, type ProductRef } from "@/lib/data/founder";
import type { ProductReadRun } from "@/lib/api-client/client";
import { knownRows } from "@/lib/founder/results";

const bare = (site: string) => site.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** The first seconds after a website is given. It stops when the read ends and hands the
 * result on, so the founder checks the product before any search starts. */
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

  const site = bare(latest?.website ?? website);
  return (
    <div className="grid gap-5">
      <div>
        <h1 className="text-balance text-2xl font-sans-semibold text-ink">Reading your website</h1>
        <p className="mt-1 flex items-center gap-2 text-sm text-ink-muted">
          <Spinner />
          <span role="status" className="break-all">{`Opening ${site}`}</span>
        </p>
        <p className="mt-1 text-sm text-ink-muted">
          Next you check what we found, then we start looking for customers.
        </p>
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <div className="grid min-w-0 gap-4">
          <WhatWeDo
            running
            steps={[
              {
                stage: "read",
                label: `Reading ${site}`,
                state: "running",
                detail: "Home, pricing and customer pages. About a minute.",
              },
            ]}
          />
          <WhatWeKnow name="your product" rows={knownRows(null, String)} reading editable={false} />
        </div>
        <CompaniesSoFar customers={[]} searching hrefOf={() => ""} />
      </div>
    </div>
  );
}
