"use client";

import { useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { loadState } from "@/lib/mock/store";

/** Quiet empty state: a plain sentence and, when there is one, the next step. */
export function EmptyBlock({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-md border border-dashed border-line-strong px-5 py-8 text-center">
      <p className="font-sans-semibold text-ink">{title}</p>
      {children ? <p className="mx-auto mt-1 max-w-md text-sm text-ink-muted">{children}</p> : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function ErrorBlock({
  onRetry,
  what = "this page",
}: {
  onRetry: () => void;
  what?: string;
}) {
  return (
    <div role="alert" className="rounded-md bg-error-subtle px-5 py-6">
      <p className="font-sans-semibold text-error">We could not load {what}.</p>
      <p className="mt-1 text-sm text-ink-muted">Nothing was changed. Try again in a moment.</p>
      <Button variant="quiet" size="sm" className="mt-3" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

function LoadingBlock() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-3">
      <Skeleton className="h-7 w-1/3 rounded-md" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-24 w-full rounded-md" />
      <Skeleton className="h-24 w-full rounded-md" />
    </div>
  );
}

/**
 * Every journey screen sits inside one. It shows a loading state first,
 * then the content, or an error with Try again when the mock panel asks for one.
 */
export function Screen({
  children,
  what,
  instant = false,
}: {
  children: ReactNode;
  what?: string;
  instant?: boolean;
}) {
  const [phase, setPhase] = useState<"loading" | "ready" | "error">(instant ? "ready" : "loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (instant) return;
    setPhase("loading");
    const flags = loadState().flags;
    const timer = window.setTimeout(
      () => setPhase(flags.dataError ? "error" : "ready"),
      flags.slow ? 2500 : 300,
    );
    return () => window.clearTimeout(timer);
  }, [attempt, instant]);

  if (phase === "loading") return <LoadingBlock />;
  if (phase === "error") return <ErrorBlock what={what} onRetry={() => setAttempt((n) => n + 1)} />;
  return <>{children}</>;
}
