"use client";

import { useState } from "react";

import { ChoosePage } from "@/components/composed/screen/ChoosePage";
import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import type { FounderCheck } from "@/lib/api-client/founder-fit";
import type { ProductRef } from "@/lib/data/founder";
import { saveChecks, useChecksPreview } from "@/lib/data/founder-fit";
import { useAction } from "@/lib/data/founder-search-controls";
import { changesLine, sameChecks } from "@/lib/founder/choosing";
import type { FounderIntent } from "@/lib/founder/product";

import { AlwaysLeaveOut } from "./AlwaysLeaveOut";
import { CompaniesChange } from "./CompaniesChange";
import { FounderChecks } from "./FounderChecks";
import { LookingFor } from "./LookingFor";

export const CHOOSE_INFO =
  "What makes a company a good match for you. Try a change and see what it does before you use it.";

/** The founder's checks on the left as a draft, their own companies on the right. */
export function FounderChoosing({
  target,
  product,
  saved,
}: {
  target: ProductRef;
  product: FounderIntent;
  saved: FounderCheck[];
}) {
  const [checks, setChecks] = useState(saved);
  // What was saved last: the read behind `saved` answers a moment later.
  const [kept, setKept] = useState(saved);
  const [done, setDone] = useState(false);
  const save = useAction();
  const { preview, waiting, error } = useChecksPreview(target, checks, kept);
  const changed = !sameChecks(checks, kept);

  function change(next: FounderCheck[]) {
    setDone(false);
    setChecks(next);
  }
  async function keep() {
    const worked = await save.run(() => saveChecks(target, checks));
    if (!worked) return;
    setKept(checks);
    setDone(true);
  }

  return (
    <ChoosePage
      info={CHOOSE_INFO}
      changed={changed}
      busy={save.busy}
      error={save.error}
      saved={done ? "Saved. Your companies are matched with these checks now." : null}
      summary={
        preview && !waiting ? changesLine(preview.companies) : "Working out the new matches."
      }
      onSave={() => void keep()}
      onBack={() => change(kept)}
      preview={
        <>
          {error ? <Notice boxed>{error}</Notice> : null}
          {preview?.companies.length ? (
            <CompaniesChange preview={preview} changed={changed} waiting={waiting} />
          ) : preview ? (
            <Panel title="What changes">
              <p className="text-sm text-ink-muted">
                Your companies show here once a search has found some, with what each check does to
                them.
              </p>
            </Panel>
          ) : error ? null : (
            <Skeleton className="h-96 rounded-card" />
          )}
        </>
      }
    >
      <FounderChecks checks={checks} tallies={preview?.checks ?? []} onChange={change} />
      <LookingFor product={product} />
      <AlwaysLeaveOut />
    </ChoosePage>
  );
}
