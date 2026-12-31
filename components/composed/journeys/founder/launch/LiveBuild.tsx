"use client";

import type { ReactNode } from "react";

import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Spinner } from "@/components/ui/Spinner";
import { useElapsedSeconds } from "@/hooks/useElapsedSeconds";
import type { FounderRun } from "@/lib/api-client/client";
import {
  useFirstSearch,
  useFounderProduct,
  useFounderSearch,
  useProductRead,
  useSiteLook,
  type ProductRef,
} from "@/lib/data/founder";
import { stopFounderSearch, useAction } from "@/lib/data/founder-search-controls";
import { buildSteps } from "@/lib/founder/build-steps";
import { homeCard } from "@/lib/founder/home";
import { homeStep } from "@/lib/founder/home-step";
import { isSearching } from "@/lib/founder/live";
import { searchSteps, type SearchEvent } from "@/lib/founder/progress";
import { siteName } from "@/lib/founder/product";

import { NothingYet } from "../home/NothingYet";
import { LoadingRows } from "../live/GoalGate";
import { BuildRail } from "./BuildRail";
import { BuildResults } from "./BuildResults";
import { FewResults } from "./FewResults";
import { ProductFound } from "./ProductFound";

function Clock({ since }: { since: string }) {
  const seconds = useElapsedSeconds(Date.parse(since));
  return (
    <span aria-hidden className="text-sm tabular-nums text-ink-muted">
      {`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`}
    </span>
  );
}

/** What is happening right now, in the search's own words. */
function nowDoing(run: FounderRun | null, reading: string | null): string {
  if (run && isSearching(run)) {
    const steps = searchSteps(run.progress as SearchEvent[] | undefined);
    return (
      [...steps].reverse().find((step) => step.state === "running")?.label ?? "Starting the search"
    );
  }
  return reading ? `Reading ${reading}` : "Starting the search";
}

/** A product from its website to people to write to. The steps are on the left and what each
 * one found fills in on the right, best first, with a way to each full page. */
export function LiveBuild({ target, footer }: { target: ProductRef; footer?: ReactNode }) {
  const product = useFounderProduct(target);
  const search = useFounderSearch(target);
  const read = useProductRead(target);
  const first = useFirstSearch(target);
  const stop = useAction();
  const latestRead = read.status === "ready" ? read.data : null;
  const website =
    latestRead?.website ??
    (product.status === "ready" ? (product.data.product?.website ?? null) : null);
  const look = useSiteLook(website);

  if (product.status === "error" || search.status === "error") {
    return (
      <ErrorBlock
        what="your product"
        onRetry={() => {
          product.reload();
          search.reload();
        }}
      />
    );
  }
  if (product.status !== "ready" || search.status !== "ready" || read.status === "loading") {
    return <LoadingRows label="Opening your product" />;
  }

  const run = search.data;
  const searching = run !== null && isSearching(run);
  const reading = first.phase === "reading" || first.phase === "starting";
  const card = homeCard(product.data, run, !run && homeStep(first).fromSite);
  const stuck = !searching && !reading && card !== "customers";
  const steps = buildSteps(product.data, run, reading);
  const facts = look === null || look === "looking" ? null : (look.facts ?? null);
  const working = searching || reading;

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[13.5rem_minmax(0,1fr)]">
      <div className="z-10 grid min-w-0 grid-cols-1 gap-4 bg-surface max-lg:sticky max-lg:-top-4 max-lg:py-2 lg:sticky lg:top-0">
        {working ? (
          <div className="flex items-center gap-2 lg:items-start">
            <span className="lg:mt-0.5">
              <Spinner />
            </span>
            <p role="status" className="min-w-0 flex-1 text-sm font-sans-semibold text-ink">
              {nowDoing(run, website ? siteName(website) : null)}
            </p>
            {searching || latestRead ? (
              <Clock since={searching ? run.created_at : (latestRead?.created_at ?? "")} />
            ) : null}
          </div>
        ) : null}
        <BuildRail steps={steps} />
        {searching ? (
          <div className="grid gap-2 max-lg:hidden">
            <p className="text-xs text-ink-muted">
              You can close this. We keep looking, and it all waits on Home.
            </p>
            <Button
              size="sm"
              variant="quiet"
              icon={<Ic n="stop" />}
              loading={stop.busy}
              onClick={() => void stop.run(() => stopFounderSearch(target, run.run_id))}
            >
              Stop looking
            </Button>
          </div>
        ) : null}
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-8">
        <ProductFound
          product={product.data}
          read={latestRead?.product ?? null}
          website={website}
          facts={facts}
          looking={look === "looking"}
          reading={reading}
        />
        {stuck ? <NothingYet card={card} target={target} run={run} first={first} /> : null}
        <BuildResults
          target={target}
          product={product.data}
          run={run}
          searching={searching}
          reading={reading}
        />
        {run ? <FewResults target={target} run={run} product={product.data} /> : null}
        {footer}
      </div>
    </div>
  );
}
