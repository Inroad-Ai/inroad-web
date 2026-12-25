"use client";

import { useStore } from "@/lib/ledger/use-store";
import { wordsStores } from "@/lib/ledger/words-store";

import { Page } from "../shell/Page";
import { usePipeline } from "../shell/PipelineContext";
import { PageEmpty, PageFailed, PageLoading, usePageState } from "../states/PageStates";
import type { LedgerPageProps } from "../states/page-props";

import { WordAvoid } from "./WordAvoid";
import { WordExample } from "./WordExample";
import { WordLearn } from "./WordLearn";
import { WordOwnRule } from "./WordOwnRule";
import { WordSwitches } from "./WordSwitches";
import { WordTaught } from "./WordTaught";
import { WordTone } from "./WordTone";

export function WordsPage({ state }: LedgerPageProps) {
  const { pipeline, info } = usePipeline();
  const words = useStore(wordsStores.of(pipeline));
  const { view, retry, leave } = usePageState(state);
  const thing = info.draftWord;
  return (
    <Page
      title="How we write"
      icon="edit"
      tip={`Every ${thing} follows these. You can still change each one`}
    >
      {view === "load" ? <PageLoading shape="words" /> : null}
      {view === "fail" ? <PageFailed page="words" onRetry={retry} /> : null}
      {view === "empty" ? <PageEmpty page="words" onStart={leave} /> : null}
      {view === "ready" ? (
        <div className="rlg">
          <div>
            <WordSwitches words={words} thing={thing} />
            <WordTone words={words} />
            <WordOwnRule words={words} thing={thing} />
            <WordAvoid words={words} />
          </div>
          <div>
            <WordExample words={words} thing={thing} />
            <WordTaught words={words} />
            <WordLearn words={words} thing={thing} />
          </div>
        </div>
      ) : null}
    </Page>
  );
}
