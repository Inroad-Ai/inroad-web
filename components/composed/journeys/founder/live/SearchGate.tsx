"use client";

import { useState, type ReactNode } from "react";

import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import { Ic } from "@/components/ui/kit";
import { useElapsedSeconds } from "@/hooks/useElapsedSeconds";
import type { FounderRun } from "@/lib/api-client/client";
import {
  startFounderSearch,
  useFounderProduct,
  useFounderSearch,
  type ProductRef,
} from "@/lib/data/founder";
import { searchSteps, type SearchEvent } from "@/lib/founder/progress";
import { isComplete, type FounderIntent } from "@/lib/founder/product";

import { LoadingRows, ProductGate } from "./GoalGate";

export interface FinishedSearch {
  target: ProductRef;
  run: FounderRun;
  product: FounderIntent;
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

function SearchBody({
  target,
  title,
  children,
}: {
  target: ProductRef;
  title: string;
  children: (search: FinishedSearch) => ReactNode;
}) {
  const product = useFounderProduct(target);
  const search = useFounderSearch(target);

  if (product.status === "ready" && search.status === "ready") {
    if (search.data?.status === "completed") {
      return <>{children({ target, run: search.data, product: product.data })}</>;
    }
    const isActive = search.data?.status === "pending" || search.data?.status === "running";
    return (
      <>
        <PageTitle title={title} />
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
        <PageTitle title={title} />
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

/** Shows `children` once the goal's newest search is done, and what to do next until then. */
export function SearchGate({
  title,
  children,
}: {
  title: string;
  children: (search: FinishedSearch) => ReactNode;
}) {
  return (
    <ProductGate title={title}>
      {(target) => (
        <SearchBody target={target} title={title}>
          {children}
        </SearchBody>
      )}
    </ProductGate>
  );
}
