"use client";

import { useEffect, useRef } from "react";

import { LiveSteps, type LiveStep } from "@/components/composed/progress/LiveSteps";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import {
  useFirstSearch,
  useFounderSearch,
  useProductRead,
  type ProductRef,
} from "@/lib/data/founder";

const bare = (site: string) => site.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** Onboarding's last screen for a founder with a website: the site read, then the first
 * search starting. Home opens once the search runs, so it only ever shows the search. */
export function StepReading({
  target,
  website,
  onDone,
}: {
  target: ProductRef;
  website: string;
  onDone: () => void;
}) {
  const first = useFirstSearch(target);
  const read = useProductRead(target);
  const search = useFounderSearch(target);

  const latest = read.status === "ready" ? read.data : null;
  const searchStarted = search.status === "ready" && search.data !== null;
  const stuck = first.phase === "missing" || first.phase === "unread";

  const left = useRef(false);
  useEffect(() => {
    if (!searchStarted || left.current) return;
    left.current = true;
    onDone();
  }, [searchStarted, onDone]);

  const readDone = latest?.status === "completed";
  const pages = latest?.pages?.length ?? 0;
  const steps: LiveStep[] = [
    {
      label: `Reading ${bare(latest?.website ?? website)}`,
      state: readDone ? "done" : latest?.status === "failed" ? "failed" : "running",
      detail: readDone
        ? `${pages} ${pages === 1 ? "page" : "pages"} read`
        : "Home, pricing and customer pages. About a minute.",
    },
  ];
  if (readDone) {
    steps.push({
      label: "Filling in your product",
      state: first.phase === "missing" ? "failed" : searchStarted ? "done" : "running",
      detail: null,
    });
  }
  if (readDone && first.phase !== "missing") {
    steps.push({
      label: "Starting your customer search",
      state: first.phase === "unread" ? "failed" : searchStarted ? "done" : "running",
      detail: null,
    });
  }

  return (
    <div>
      <h1 className="text-balance font-display text-title text-ink">Reading your website</h1>
      <p className="mt-2 text-sm text-ink-muted">
        We fill in your product from it, then start looking for customers.
      </p>
      <div className="mt-8">
        <LiveSteps title="Setting up your product" steps={steps} working={!stuck} />
      </div>
      {stuck ? (
        <div className="mt-6">
          <Notice boxed>
            {first.phase === "missing"
              ? "Your site did not say everything the search needs. Add it on your product page and we start."
              : `${first.error ?? "We could not read your site."} You can fill in your product by hand.`}
          </Notice>
          <Button className="mt-4" href="/product">
            Go to my product
          </Button>
        </div>
      ) : null}
    </div>
  );
}
