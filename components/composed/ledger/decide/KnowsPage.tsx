"use client";

import { useState } from "react";

import { FACT_GROUPS, countFacts, factsAsText, knowsStores } from "@/lib/ledger/knows-store";
import { downloadText } from "@/lib/ledger/own-files";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import { homeStores } from "@/lib/ledger/work-home";

import { ThreeAnswers } from "../home/ThreeAnswers";
import { Page } from "../shell/Page";
import { usePipeline } from "../shell/PipelineContext";
import { PageEmpty, PageFailed, PageLoading, usePageState } from "../states/PageStates";
import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";

import { FactAdd } from "./FactAdd";
import { FactColumn } from "./FactColumn";

export function KnowsPage({ state }: LedgerPageProps) {
  const { pipeline } = usePipeline();
  const knows = useStore(knowsStores.of(pipeline));
  const { answers } = useStore(homeStores.of(pipeline));
  const { view, retry, leave } = usePageState(state);
  const [adding, setAdding] = useState(false);
  const given = Object.entries(answers);
  const count = countFacts(knows) + given.length;

  const download = () => {
    const said = given.map(([question, answer]) => `- ${question} ${answer}`);
    const parts = [factsAsText(knows)];
    if (said.length) parts.push(["Your answers", ...said].join("\n"));
    downloadText("what-inroad-knows.txt", parts.join("\n\n"));
    showToast("Saved as what-inroad-knows.txt");
  };

  const empty = view === "empty" || (view === "ready" && count === 0 && !adding);
  return (
    <Page
      title="What InRoad knows"
      icon="brain"
      tip="Wrong here means wrong everywhere. Fix it once"
      className="knw"
      actions={
        view === "ready" ? (
          <>
            <IconButton icon="dl" label="Download all of it" onClick={download} />
            <Button icon="plus" aria-expanded={adding} onClick={() => setAdding(!adding)}>
              Add something
            </Button>
          </>
        ) : null
      }
    >
      {view === "load" ? <PageLoading shape="knows" /> : null}
      {view === "fail" ? <PageFailed page="knows" onRetry={retry} /> : null}
      {empty ? (
        <PageEmpty
          page="knows"
          onStart={() => {
            leave();
            setAdding(true);
          }}
        />
      ) : null}
      {view === "ready" && !empty ? (
        <>
          <div className="hh">
            <div>
              <p className="big">{count === 1 ? "1 thing" : `${count} things`} we know about you</p>
              <p className="ld">We use them to choose and to write. Nobody else sees them.</p>
            </div>
          </div>
          {adding ? <FactAdd onDone={() => setAdding(false)} /> : null}
          <div className="kng">
            {FACT_GROUPS.map((group, index) => (
              <FactColumn key={group.key} index={index} />
            ))}
          </div>
          <ThreeAnswers />
        </>
      ) : null}
    </Page>
  );
}
