"use client";

import { useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { isSessionEnded } from "@/lib/load-failure";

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

/**
 * A load that failed: what could not load and one next step. `message` is read only to
 * tell a signed-out person (Sign in) from any other failure (Try again); it is never
 * shown, since an error body can carry details the person should not see. `back` adds a
 * way out to the list the page came from.
 */
export function ErrorBlock({
  onRetry,
  what = "this page",
  message,
  back,
}: {
  onRetry: () => void;
  what?: string;
  message?: string;
  back?: { href: string; label: string };
}) {
  const signedOut = message !== undefined && isSessionEnded(message);
  return (
    <div role="alert" className="rounded-md bg-error-subtle px-5 py-6">
      <p className="font-sans-semibold text-error">
        {signedOut ? "You have been signed out." : `We could not load ${what}.`}
      </p>
      <p className="mt-1 text-sm text-ink-muted">
        {signedOut
          ? "Sign in again to carry on. Nothing was changed."
          : "Nothing was changed. Try again in a moment."}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {signedOut ? (
          <Button href="/login" size="sm">
            Sign in
          </Button>
        ) : (
          <Button variant="quiet" size="sm" onClick={onRetry}>
            Try again
          </Button>
        )}
        {back ? (
          <Button href={back.href} variant="quiet" size="sm">
            {back.label}
          </Button>
        ) : null}
      </div>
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
 * Every journey screen sits inside one. It shows a loading state for a moment,
 * then the content, so stored values are read before anything is drawn.
 */
export function Screen({ children, instant = false }: { children: ReactNode; instant?: boolean }) {
  const [ready, setReady] = useState(instant);

  useEffect(() => {
    if (instant) return;
    setReady(false);
    const timer = window.setTimeout(() => setReady(true), 300);
    return () => window.clearTimeout(timer);
  }, [instant]);

  return ready ? <>{children}</> : <LoadingBlock />;
}
