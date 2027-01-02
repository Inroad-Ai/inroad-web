"use client";

import type { ReactNode } from "react";

import { LEAVE, LiveLayout, StopButton } from "@/components/composed/live-search/LiveLayout";
import { sectionId } from "@/components/composed/live-search/ResultSection";
import { ToldSection } from "@/components/composed/live-search/ToldSection";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { RecordSkeleton } from "@/components/composed/screen/Skeletons";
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
import { buildRail } from "@/lib/founder/build-rail";
import { buildSteps } from "@/lib/founder/build-steps";
import { homeCard } from "@/lib/founder/home";
import { homeStep } from "@/lib/founder/home-step";
import { isSearching } from "@/lib/founder/live";
import { wholeSearch } from "@/lib/founder/more";
import { siteName } from "@/lib/founder/product";

import { NothingYet } from "../home/NothingYet";
import { SearchStrip } from "../live/SearchStrip";
import { BuildResults } from "./BuildResults";
import { FewResults } from "./FewResults";
import { ProductFound } from "./ProductFound";

/** A product from its website to people to write to. The steps are on the left and what each
 * one found fills in on the right, with a way to each full page. */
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
  const { steps, told } = buildRail(buildSteps(product.data, run, reading));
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
  const saved = product.data.product;
  const yours = run ? (
    <ToldSection
      id="product"
      title="Your product"
      name={saved?.name || run.product.name}
      line={[saved?.one_liner, website ? siteName(website) : null].filter(Boolean).join(" · ")}
      change="Change your product"
      href="/product?tab=details"
    />
  ) : (
    <ProductFound
      product={product.data}
      read={latestRead?.product ?? null}
      website={website}
      facts={facts}
      looking={look === "looking"}
      reading={reading}
    />
  );

  const band = searching ? (
    <SearchStrip
      variant="band"
      run={run}
      heading={`Finding customers for ${run.product.name}`}
      tagline={stop.error ?? LEAVE}
      action={
        <StopButton
          busy={stop.busy}
          onStop={() => void stop.run(() => stopFounderSearch(target, run.run_id))}
        />
      }
    />
  ) : reading ? (
    <PipelineLoader
      variant="band"
      heading={website ? `Reading ${siteName(website)}` : "Starting the search"}
      tagline={LEAVE}
      steps={readingSteps}
      working
      startedAt={latestRead ? Date.parse(latestRead.created_at) : null}
    />
  ) : null;

  return (
    <LiveLayout band={band} steps={steps} told={told} searching={searching || reading}>
      {/* Until a search runs, the product is all there is to show. */}
      {run ? null : yours}
      {stuck ? (
        // What the first step opens when it found nothing.
        <div id={sectionId("companies")} className="grid grid-cols-1 gap-4">
          <NothingYet card={card} target={target} run={run} first={first} product={product.data} />
        </div>
      ) : null}
      {run ? (
        <BuildResults
          target={target}
          product={product.data}
          run={run}
          searching={searching}
          steps={steps}
        />
      ) : null}
      {run ? <FewResults target={target} run={run} product={product.data} /> : null}
      {run ? yours : null}
      {footer}
    </LiveLayout>
  );
}
