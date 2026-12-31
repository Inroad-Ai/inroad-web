"use client";

import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { usePhone } from "@/hooks/useNarrow";

import { ChoosingBar } from "../journeys/rules/ChoosingBar";

const PREVIEW_ID = "what-changes";

/** How we choose, for every pipeline: the rules on the left, and on the right what they do to
 * the person's own list. Nothing is saved until they say so. */
export function ChoosePage({
  info,
  changed,
  busy = false,
  error,
  saved,
  summary,
  onSave,
  onBack,
  preview,
  children,
}: {
  info: string;
  /** Something is different from what is saved. */
  changed: boolean;
  busy?: boolean;
  error?: string | null;
  /** Said once after saving, such as "Saved. Your list is in the new order." */
  saved?: string | null;
  /** What the changes do, in one sentence, for the bar on a phone. */
  summary: string;
  onSave: () => void;
  onBack: () => void;
  /** What changes. */
  preview: ReactNode;
  /** The rules. */
  children: ReactNode;
}) {
  const phone = usePhone();
  return (
    <>
      <PageHeader
        title="How we choose"
        icon="lines"
        info={info}
        actions={
          changed && !phone ? (
            <>
              <Button size="sm" variant="quiet" onClick={onBack}>
                Go back to before
              </Button>
              <Button size="sm" loading={busy} onClick={onSave}>
                Use these from now on
              </Button>
            </>
          ) : null
        }
      />
      <div className="grid min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <div className="grid min-w-0 grid-cols-1 gap-4">
          {error ? <Notice boxed>{error}</Notice> : null}
          {saved && !changed ? (
            <Notice tone="neutral" boxed>
              {saved}
            </Notice>
          ) : null}
          {children}
        </div>
        <div id={PREVIEW_ID} className="grid min-w-0 grid-cols-1 gap-4 lg:sticky lg:top-sticky">
          {preview}
        </div>
      </div>
      {changed && phone ? (
        <ChoosingBar
          summary={summary}
          busy={busy}
          previewId={PREVIEW_ID}
          onSave={onSave}
          onBack={onBack}
        />
      ) : null}
    </>
  );
}
