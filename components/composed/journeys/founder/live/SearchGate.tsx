"use client";

import { useState, type ReactNode } from "react";

import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { useElapsedSeconds } from "@/hooks/useElapsedSeconds";
import type { FounderRun } from "@/lib/api-client/client";
import { startFounderSearch, useFounderProduct, useFounderSearch } from "@/lib/data/founder";
import { isComplete, type FounderIntent } from "@/lib/founder/product";

import { GoalGate, LoadingRows } from "./GoalGate";

export interface FinishedSearch {
  goalId: string;
  run: FounderRun;
  product: FounderIntent;
}

/** Starts a search and keeps its error, so every button that starts one behaves the same. */
export function useStartSearch(goalId: string) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function start() {
    setBusy(true);
    setError(null);
    try {
      await startFounderSearch(goalId);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The search did not start. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return { start, busy, error };
}

function Searching({ run }: { run: FounderRun }) {
  const seconds = useElapsedSeconds(Date.parse(run.created_at));
  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  return (
    <div className="rounded-md border border-line p-5">
      <p role="status" className="font-sans-semibold text-ink">
        Finding customers for {run.product.name}
      </p>
      <p className="mt-1 text-sm text-ink-muted">
        We look for competitors, then for companies, places and communities that could buy from you,
        and read each one. This takes about 2 to 3 minutes. You can leave this page and come back.
      </p>
      <p aria-hidden className="mt-3 text-sm tabular-nums text-ink-muted">
        {clock}
      </p>
    </div>
  );
}

function NoResults({
  goalId,
  product,
  run,
}: {
  goalId: string;
  product: FounderIntent;
  run: FounderRun | null;
}) {
  const { start, busy, error } = useStartSearch(goalId);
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

function SearchBody({
  goalId,
  title,
  children,
}: {
  goalId: string;
  title: string;
  children: (search: FinishedSearch) => ReactNode;
}) {
  const product = useFounderProduct(goalId);
  const search = useFounderSearch(goalId);

  if (product.status === "ready" && search.status === "ready") {
    if (search.data?.status === "completed") {
      return <>{children({ goalId, run: search.data, product: product.data })}</>;
    }
    const isActive = search.data?.status === "pending" || search.data?.status === "running";
    return (
      <>
        <PageTitle title={title} />
        {search.data && isActive ? (
          <Searching run={search.data} />
        ) : (
          <NoResults goalId={goalId} product={product.data} run={search.data} />
        )}
      </>
    );
  }
  if (product.status === "error" || search.status === "error") {
    return (
      <>
        <PageTitle title={title} />
        <ErrorBlock
          what={title.toLowerCase()}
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

/** Shows `children` once the goal's newest search is done, and what to do next until then. */
export function SearchGate({
  title,
  children,
}: {
  title: string;
  children: (search: FinishedSearch) => ReactNode;
}) {
  return (
    <GoalGate title={title}>
      {(goalId) => (
        <SearchBody goalId={goalId} title={title}>
          {children}
        </SearchBody>
      )}
    </GoalGate>
  );
}
