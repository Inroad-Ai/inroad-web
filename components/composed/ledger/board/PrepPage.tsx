"use client";

import { useState } from "react";

import { useSearchParams } from "next/navigation";

import { downloadText } from "@/lib/ledger/own-files";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import { NO_NOTES, calendarFile, callFor, prepStores } from "@/lib/ledger/work-prep";

import { Page } from "../shell/Page";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { PageEmpty } from "../states/PageEmpty";
import { PageFailed } from "../states/PageFailed";
import { PageLoading } from "../states/PageLoading";
import { usePageState } from "../states/PageStates";
import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";

import { PrepDesk } from "./PrepDesk";

export function PrepPage({ state }: LedgerPageProps) {
  const { pipeline } = usePipeline();
  const { items } = useWork();
  const query = useSearchParams();
  const { view, retry } = usePageState(state);
  const saved = useStore(prepStores.of(pipeline));
  const [practising, setPractising] = useState(query.get("practise") === "1");
  const call = callFor(pipeline, items, query.get("about") ?? "");
  const notes = (call && saved[call.id]) ?? NO_NOTES;
  const covered = ["load", "fail", "empty"].includes(view);

  const body = () => {
    if (view === "load") return <PageLoading shape="prep" />;
    if (view === "fail") return <PageFailed page="prep" onRetry={retry} />;
    if (view === "empty" || !call) return <PageEmpty page="prep" />;
    return (
      <PrepDesk
        key={call.id}
        call={call}
        notes={notes}
        practising={practising}
        onPractise={setPractising}
      />
    );
  };
  return (
    <Page
      title={pipeline === "job" ? "Interview" : "Call"}
      icon="cal"
      back="board"
      className={view === "empty" || view === "fail" ? undefined : "wr0"}
      actions={
        !covered && call && (notes.when || call.prep.when) ? (
          <Button
            icon="cal"
            onClick={() => {
              downloadText("call-notes.ics", calendarFile(call, notes));
              showToast("Saved to your downloads. Open it to add the call and your notes");
            }}
          >
            Download for my calendar
          </Button>
        ) : null
      }
    >
      {body()}
    </Page>
  );
}
