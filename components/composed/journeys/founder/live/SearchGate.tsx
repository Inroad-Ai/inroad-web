"use client";

import { useContext, useState, type ReactNode } from "react";

import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { useChosenSearch } from "@/hooks/useChosenSearch";
import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";
import {
  startFounderSearch,
  useFounderProduct,
  useFounderSearch,
  type ProductRef,
} from "@/lib/data/founder";
import { isSearching, liveMarket, liveRun } from "@/lib/founder/live";
import { SEARCH_WORDS, taskOf, type SearchTask, type SplitRun } from "@/lib/founder/more";
import { searchSteps, type SearchEvent } from "@/lib/founder/progress";
import {
  ALL_SEARCHES,
  chosenSearch,
  forSearch,
  shownRun,
  type ListName,
} from "@/lib/founder/searches";
import { isComplete, type FounderIntent } from "@/lib/founder/product";

import { CompaniesSoFar } from "../results/CompaniesSoFar";
import { WhatWeDo } from "../results/WhatWeDo";
import { GateFrame, LoadingRows, ProductGate } from "./GoalGate";
import { SearchPicker } from "./SearchPicker";
import { SearchStrip } from "./SearchStrip";

/** Shows a first search before it ends: true for its companies, or which other list. */
type WhileRunning = boolean | Exclude<ListName, "customers">;

export interface FinishedSearch {
  target: ProductRef;
  /** Every finished search together, or only the one the founder picked (`bySearch`). */
  run: FounderRun;
  product: FounderIntent;
  /** The "which search" picker, for the page to place under its title. Empty unless
   * `bySearch` and there are two searches or more. */
  searchPicker: ReactNode;
  /** One search is picked, so an empty list may only mean that search found nothing. */
  oneSearch: boolean;
  /** Back to every search together. */
  showAll: () => void;
  /** The first search is still running and `run` holds what it found so far. The list can
   * grow and change order until it ends. Only pages that ask with `whileRunning` get this. */
  searching: boolean;
  /** A search is running, first or not, so numbers can change between two looks at the list.
   * Links then name the company. */
  moving: boolean;
  /** The run whose read made this list. While a new search runs `run` stands in under the
   * last finished search's id, but the list (renumbered) is the new run's; writing to a
   * customer names this run, so the server reads the same list. */
  listRunId: string;
  /** Companies every search together found and nobody read. */
  couldFit: FounderCustomer[];
  /** What the running search is for. Null when none runs. */
  runningTask: SearchTask | null;
}

/** Starts a search and keeps its error, so every button that starts one behaves the same. */
export function useStartSearch(target: ProductRef, task: SearchTask = "all") {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** True once the search has started. */
  async function start(): Promise<boolean> {
    setBusy(true);
    setError(null);
    try {
      await startFounderSearch(target, task);
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The search did not start. Try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { start, busy, error };
}

export function Searching({ run }: { run: FounderRun }) {
  const steps = searchSteps(run.progress as SearchEvent[] | undefined);
  return (
    <div className="grid gap-4">
      <div>
        <p className="text-xl font-sans-semibold text-ink">
          Finding customers for {run.product.name}
        </p>
        <p className="mt-1 text-sm text-ink-muted">
          This takes about 2 to 3 minutes. You can leave this page and come back.
        </p>
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <WhatWeDo steps={steps} running startedAt={Date.parse(run.created_at)} />
        <CompaniesSoFar customers={[]} searching hrefOf={() => ""} />
      </div>
    </div>
  );
}

function NoResults({
  target,
  product,
  run,
}: {
  target: ProductRef;
  product: FounderIntent;
  run: FounderRun | null;
}) {
  const { start, busy, error } = useStartSearch(target);
  if (!isComplete(product)) {
    return (
      <EmptyBlock
        title="Describe your product first"
        action={
          <Button href="/product?tab=details" size="sm">
            Describe your product
          </Button>
        }
      >
        We need to know what you sell and who could buy it.
      </EmptyBlock>
    );
  }
  return (
    <>
      <EmptyBlock
        title={run ? "The search did not finish" : "No search yet"}
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button size="sm" loading={busy} onClick={() => void start()}>
              {run ? "Try again" : "Find customers"}
            </Button>
            <Button href="/product?tab=details" size="sm" variant="quiet">
              Edit your product
            </Button>
          </div>
        }
      >
        {run
          ? (run.error ?? "Something went wrong on our side.")
          : "Your product is ready. A search takes about 2 to 3 minutes."}
      </EmptyBlock>
      {error ? (
        <Notice boxed className="mt-4">
          {error}
        </Notice>
      ) : null}
    </>
  );
}

/** An error as a whole sentence, whether or not the server ended it with a full stop. */
const sentence = (error: string | null | undefined) =>
  `${(error ?? "something went wrong on our side").replace(/[.\s]+$/, "")}.`;

/** Above the earlier results while a new search runs, or after it failed. */
function LatestSearch({ run }: { run: FounderRun }) {
  const words = SEARCH_WORDS[taskOf(run)];
  if (run.status === "failed") {
    return (
      <Notice boxed className="mb-5">
        The new search did not finish: {sentence(run.error)} Your earlier results are below. Try
        again with {words.button}.
      </Notice>
    );
  }
  return (
    <div className="mb-5">
      <SearchStrip run={run} heading={words.heading} tagline={words.tagline} />
    </div>
  );
}

function Finished({
  target,
  latest,
  shown,
  product,
  bySearch,
  list,
  searching,
  record,
  children,
}: {
  target: ProductRef;
  latest: SplitRun;
  shown: FounderRun;
  product: FounderIntent;
  bySearch: boolean;
  list: ListName;
  searching: boolean;
  record: boolean;
  children: (search: FinishedSearch) => ReactNode;
}) {
  const { chosen, choose } = useChosenSearch(target.productId);
  const which = bySearch ? chosenSearch(shown, chosen) : ALL_SEARCHES;
  const run = bySearch ? forSearch(shown, which) : shown;
  const searchPicker = bySearch ? (
    <SearchPicker run={shown} list={list} value={which} onChange={choose} />
  ) : null;
  return (
    <>
      {latest.status === "completed" || searching || record ? null : <LatestSearch run={latest} />}
      {children({
        target,
        run,
        product,
        searchPicker,
        oneSearch: which !== ALL_SEARCHES,
        showAll: () => choose(ALL_SEARCHES),
        searching,
        moving: isSearching(latest),
        listRunId: latest.run_id,
        couldFit: latest.couldFit ?? [],
        runningTask: isSearching(latest) ? taskOf(latest) : null,
      })}
    </>
  );
}

function SearchBody({
  target,
  title,
  bySearch,
  whileRunning,
  record,
  children,
}: {
  target: ProductRef;
  title: string;
  bySearch: boolean;
  whileRunning: WhileRunning;
  record: boolean;
  children: (search: FinishedSearch) => ReactNode;
}) {
  const product = useFounderProduct(target);
  const search = useFounderSearch(target);
  const { wrap } = useContext(GateFrame);

  if (product.status === "ready" && search.status === "ready") {
    const live =
      whileRunning === true
        ? liveRun(search.data)
        : whileRunning
          ? liveMarket(search.data, whileRunning)
          : null;
    const shown = search.data ? (shownRun(search.data) ?? live) : null;
    if (search.data && shown) {
      return (
        <Finished
          target={target}
          latest={search.data}
          shown={shown}
          product={product.data}
          bySearch={bySearch}
          list={typeof whileRunning === "string" ? whileRunning : "customers"}
          searching={shown === live}
          record={record}
        >
          {children}
        </Finished>
      );
    }
    const isActive = search.data?.status === "pending" || search.data?.status === "running";
    return wrap(
      <>
        <PageHeader title={title} />
        {search.data && isActive ? (
          <Searching run={search.data} />
        ) : (
          <NoResults target={target} product={product.data} run={search.data} />
        )}
      </>,
    );
  }
  if (product.status === "error" || search.status === "error") {
    return wrap(
      <>
        <PageHeader title={title} />
        <ErrorBlock
          what={title.toLowerCase()}
          message={product.status === "error" ? product.message : undefined}
          onRetry={() => {
            product.reload();
            search.reload();
          }}
        />
      </>,
    );
  }
  return <LoadingRows label={`Loading ${title.toLowerCase()}`} />;
}

/** Shows `children` once a search of the product has finished, and what to do next until
 * then. A newer search running or failing shows above the earlier results. `bySearch`: the
 * page can show one search at a time, and `run` holds only what the picked search found.
 * `whileRunning`: a first search that has found something already shows it (`searching`).
 * `record`: the page is about one company, so a newer search does not show above it. */
export function SearchGate({
  title,
  bySearch = false,
  whileRunning = false,
  record = false,
  children,
}: {
  title: string;
  bySearch?: boolean;
  whileRunning?: WhileRunning;
  record?: boolean;
  children: (search: FinishedSearch) => ReactNode;
}) {
  return (
    <ProductGate title={title}>
      {(target) => (
        <SearchBody
          target={target}
          title={title}
          bySearch={bySearch}
          whileRunning={whileRunning}
          record={record}
        >
          {children}
        </SearchBody>
      )}
    </ProductGate>
  );
}
