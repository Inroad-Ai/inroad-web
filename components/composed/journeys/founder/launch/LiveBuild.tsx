"use client";

import type { ReactNode } from "react";

import { ErrorBlock } from "@/components/composed/screen/Screen";
import { RecordSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { PipelineLoader, type LoaderStep } from "@/components/ui/PipelineLoader";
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
import { wholeSearch } from "@/lib/founder/more";
import { siteName } from "@/lib/founder/product";

import { NothingYet } from "../home/NothingYet";
import { SearchStrip } from "../live/SearchStrip";
import { BuildRail } from "./BuildRail";
import { BuildResults } from "./BuildResults";
import { FewResults } from "./FewResults";
import { ProductFound } from "./ProductFound";

const LEAVE = "Still looking. You can leave this page and come back.";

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
    return <RecordSkeleton label="Opening your product" />;
  }

  const run = wholeSearch(search.data);
  const searching = run !== null && isSearching(run);
  const reading = first.phase === "reading" || first.phase === "starting";
  const card = homeCard(product.data, run, !run && homeStep(first).fromSite);
  const stuck = !searching && !reading && card !== "customers";
  const steps = buildSteps(product.data, run, reading);
  const facts = look === null || look === "looking" ? null : (look.facts ?? null);

  const readingSteps: LoaderStep[] = website
    ? [
        {
          key: "read",
          label: "Opening your home, pricing and customer pages",
          detail: "About a minute",
          state: "running",
        },
      ]
    : [];
  const yours = (
    <ProductFound
      product={product.data}
      read={latestRead?.product ?? null}
      website={website}
      facts={facts}
      looking={look === "looking"}
      reading={reading}
    />
  );

  return (
    <div className="measured grid min-w-0 grid-cols-1 gap-6">
      {searching ? (
        <SearchStrip
          run={run}
          heading={`Finding customers for ${run.product.name}`}
          tagline={stop.error ?? LEAVE}
          action={
            <Button
              size="sm"
              variant="quiet"
              icon={<Ic n="stop" />}
              loading={stop.busy}
              onClick={() => void stop.run(() => stopFounderSearch(target, run.run_id))}
            >
              Stop search
            </Button>
          }
        />
      ) : reading ? (
        <PipelineLoader
          variant="strip"
          heading={website ? `Reading ${siteName(website)}` : "Starting the search"}
          tagline={LEAVE}
          steps={readingSteps}
          working
          startedAt={latestRead ? Date.parse(latestRead.created_at) : null}
        />
      ) : null}
      {/* Not a grid until the steps are beside the results, or their row would end where they do
          and they could not stay put. */}
      <div className="min-w-0 split:grid split:grid-cols-[14.5rem_minmax(0,1fr)] split:gap-6">
        <BuildRail steps={steps} />
        <div className="grid min-w-0 grid-cols-1 gap-8 pt-3 split:pt-0">
          {/* Until a search runs, the product is all there is to show. */}
          {run ? null : yours}
          {stuck ? (
            <NothingYet
              card={card}
              target={target}
              run={run}
              first={first}
              product={product.data}
            />
          ) : null}
          <BuildResults
            target={target}
            product={product.data}
            run={run}
            searching={searching}
            reading={reading}
          />
          {run ? <FewResults target={target} run={run} product={product.data} /> : null}
          {run ? yours : null}
          {footer}
        </div>
      </div>
    </div>
  );
}
