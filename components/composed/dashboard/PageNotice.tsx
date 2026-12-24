"use client";

import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { isSessionEnded } from "@/lib/load-failure";

/** A whole page with nothing to show: a failed load, no data yet, or setup
 * not finished. Every dashboard page uses this one shape for it. A failed load that
 * passes no `action` still gets one: Sign in when the session ended, otherwise Reload. */
export function PageNotice({
  isError = false,
  title,
  action,
  children,
}: {
  isError?: boolean;
  title?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const next =
    action ??
    (isError && typeof children === "string" ? (
      isSessionEnded(children) ? (
        <Button href="/login" size="sm">
          Sign in
        </Button>
      ) : (
        <Button size="sm" onClick={() => window.location.reload()}>
          Reload
        </Button>
      )
    ) : null);

  return (
    <Card
      as="section"
      padding="none"
      role={isError ? "alert" : undefined}
      className="flex flex-col items-center gap-3 px-6 py-14 text-center"
    >
      {title ? (
        <h2 className="font-display text-xl font-sans-semibold tracking-heading text-ink">
          {title}
        </h2>
      ) : null}
      <p className="max-w-md text-sm leading-relaxed text-ink-muted">{children}</p>
      {next ? <div className="mt-2 flex flex-wrap justify-center gap-2">{next}</div> : null}
    </Card>
  );
}

/** Profile and Settings both need a finished profile to show anything. */
export function SetupNotice({ subject }: { subject: string }) {
  return (
    <PageNotice
      title="Finish setting up first"
      action={
        <Button href="/onboarding" size="sm">
          Complete onboarding
        </Button>
      }
    >
      {`Complete onboarding to see your ${subject} here.`}
    </PageNotice>
  );
}
