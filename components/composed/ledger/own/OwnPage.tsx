"use client";

import type { ReactNode } from "react";

import type { PageKey } from "@/lib/ledger/types";

import { Page } from "../shell/Page";
import { PageEmpty, PageFailed, PageLoading, usePageState } from "../states/PageStates";

interface OwnPageProps {
  page: PageKey;
  title: string;
  icon: string;
  tip: string;
  state: string;
  actions?: ReactNode;
  className?: string;
  /** True when there is nothing to show, whatever the address says. */
  isEmpty?: boolean;
  onStart?: () => void;
  /** The first step on an empty page, when one button is not enough. */
  start?: ReactNode;
  children: ReactNode;
}

/** A page that belongs to one pipeline, with its empty, loading and failed faces. */
export function OwnPage(props: OwnPageProps) {
  const { page, title, icon, tip, state, actions, className, isEmpty, onStart, start, children } =
    props;
  const { view, retry, leave } = usePageState(state);
  const frame = { title, icon, tip };
  if (view === "load")
    return (
      <Page {...frame}>
        <PageLoading shape={page} />
      </Page>
    );
  if (view === "fail")
    return (
      <Page {...frame}>
        <PageFailed page={page} onRetry={retry} />
      </Page>
    );
  if (view === "empty" || isEmpty)
    return (
      <Page {...frame}>
        <PageEmpty
          page={page}
          onStart={
            onStart
              ? () => {
                  onStart();
                  leave();
                }
              : undefined
          }
        >
          {start}
        </PageEmpty>
      </Page>
    );
  return (
    <Page {...frame} actions={actions} className={className}>
      {children}
    </Page>
  );
}
