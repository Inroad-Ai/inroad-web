"use client";

import { useState, type ReactNode } from "react";

import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Spinner } from "@/components/ui/Spinner";
import { Ic } from "@/components/ui/kit";
import { useChosenSearch } from "@/hooks/useChosenSearch";
import { useElapsedSeconds } from "@/hooks/useElapsedSeconds";
import type { FounderRun } from "@/lib/api-client/client";
import {
  startFounderSearch,
  useFounderProduct,
  useFounderSearch,
  type ProductRef,
} from "@/lib/data/founder";
import { isSearching, liveRun } from "@/lib/founder/live";
import { searchSteps, type SearchEvent } from "@/lib/founder/progress";
import { ALL_SEARCHES, chosenSearch, forSearch, shownRun } from "@/lib/founder/searches";
import { isComplete, type FounderIntent } from "@/lib/founder/product";

import { LoadingRows, ProductGate } from "./GoalGate";
import { SearchPicker } from "./SearchPicker";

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
}

/** Starts a search and keeps its error, so every button that starts one behaves the same. */
export function useStartSearch(target: ProductRef) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function start() {
    setBusy(true);
    setError(null);
    try {
      await startFounderSearch(target);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The search did not start. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return { start, busy, error };
}

export function Searching({ run }: { run: FounderRun }) {
  const seconds = useElapsedSeconds(Date.parse(run.created_at));
  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  const steps = searchSteps(run.progress as SearchEvent[] | undefined);
  return (
    <div className="rounded-md border border-line p-5">
      <div className="flex items-center gap-2">
        <Spinner />
        <p role="status" className="font-sans-semibold text-ink">
          Finding customers for {run.product.name}
        </p>
        <span aria-hidden className="ml-auto text-sm tabular-nums text-ink-muted">
          {clock}
        </span>
      </div>
      <p className="mt-1 text-sm text-ink-muted">
        We look for competitors, then for companies, places and communities that could buy from you,
        and read each one. This takes about 2 to 3 minutes. You can leave this page and come back.
      </p>
      {steps.length ? (
        <ol className="mt-4 grid gap-3" aria-label="What the search is doing">
          {steps.map((step) => (
            <li key={step.stage} className="flex animate-fade-in gap-3 text-sm">
              <span className="mt-0.5">
                {step.state === "running" ? <Spinner /> : <Ic n="check" size="s" />}
              </span>
              <div className="min-w-0">
                <p className="text-ink">
                  {step.label}
                  {step.state === "running" ? (
                    <span className="text-ink-muted"> · working…</span>
                  ) : null}
                </p>
                {step.detail ? <p className="text-ink-muted">{step.detail}</p> : null}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-4 text-sm text-ink-muted">Starting the search…</p>
      )}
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
          <Button href="/product" size="sm">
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
          <div className="flex gap-2">
            <Button size="sm" loading={busy} onClick={() => void start()}>
              {run ? "Try again" : "Find customers"}
            </Button>
            <Button href="/product" size="sm" variant="quiet">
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

/** Above the earlier results while a new search runs, or after it failed. */
/** An error as a whole sentence, whether or not the server ended it with a full stop. */
const sentence = (error: string | null | undefined) =>
  `${(error ?? "something went wrong on our side").replace(/[.\s]+$/, "")}.`;

function LatestSearch({ run }: { run: FounderRun }) {
  const seconds = useElapsedSeconds(Date.parse(run.created_at));
  if (run.status === "failed") {
    return (
      <Notice boxed className="mb-5">
        The new search did not finish: {sentence(run.error)} Your earlier results are below. Try
        again with Find more companies.
      </Notice>
    );
  }
  return (
    <div className="mb-5 flex items-center gap-2 rounded-md bg-surface-raised px-4 py-3 text-sm">
      <Spinner />
      <p role="status" className="text-ink">
        A new search is running ({Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
        ). New companies join this list as they are found; nothing here is removed.
      </p>
    </div>
  );
}

function Finished({
  target,
  latest,
  shown,
  product,
  bySearch,
  searching,
  children,
}: {
  target: ProductRef;
  latest: FounderRun;
  shown: FounderRun;
  product: FounderIntent;
  bySearch: boolean;
  searching: boolean;
  children: (search: FinishedSearch) => ReactNode;
}) {
  const { chosen, choose } = useChosenSearch(target.productId);
  const which = bySearch ? chosenSearch(shown, chosen) : ALL_SEARCHES;
  const run = bySearch ? forSearch(shown, which) : shown;
  const searchPicker = bySearch ? (
    <SearchPicker run={shown} value={which} onChange={choose} />
  ) : null;
  return (
    <>
      {latest.status === "completed" || searching ? null : <LatestSearch run={latest} />}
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
      })}
    </>
  );
}

function SearchBody({
  target,
  title,
  bySearch,
  whileRunning,
  children,
}: {
  target: ProductRef;
  title: string;
  bySearch: boolean;
  whileRunning: boolean;
  children: (search: FinishedSearch) => ReactNode;
}) {
  const product = useFounderProduct(target);
  const search = useFounderSearch(target);

  if (product.status === "ready" && search.status === "ready") {
    const live = whileRunning ? liveRun(search.data) : null;
    const shown = search.data ? (shownRun(search.data) ?? live) : null;
    if (search.data && shown) {
      return (
        <Finished
          target={target}
          latest={search.data}
          shown={shown}
          product={product.data}
          bySearch={bySearch}
          searching={shown === live}
        >
          {children}
        </Finished>
      );
    }
    const isActive = search.data?.status === "pending" || search.data?.status === "running";
    return (
      <>
        <PageHeader title={title} />
        {search.data && isActive ? (
          <Searching run={search.data} />
        ) : (
          <NoResults target={target} product={product.data} run={search.data} />
        )}
      </>
    );
  }
  if (product.status === "error" || search.status === "error") {
    return (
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
      </>
    );
  }
  return <LoadingRows label={`Loading ${title.toLowerCase()}`} />;
}

/** Shows `children` once a search of the product has finished, and what to do next until
 * then. A newer search running or failing shows above the earlier results. `bySearch`: the
 * page can show one search at a time, and `run` holds only what the picked search found.
 * `whileRunning`: a first search that has found someone already shows them (`searching`). */
export function SearchGate({
  title,
  bySearch = false,
  whileRunning = false,
  children,
}: {
  title: string;
  bySearch?: boolean;
  whileRunning?: boolean;
  children: (search: FinishedSearch) => ReactNode;
}) {
  return (
    <ProductGate title={title}>
      {(target) => (
        <SearchBody target={target} title={title} bySearch={bySearch} whileRunning={whileRunning}>
          {children}
        </SearchBody>
      )}
    </ProductGate>
  );
}
