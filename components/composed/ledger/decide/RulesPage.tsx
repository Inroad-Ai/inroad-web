"use client";

import { matchNever } from "@/lib/ledger/facts-link";
import { comingLine, marketWith } from "@/lib/ledger/rules-market";
import type { Rules } from "@/lib/ledger/rules-preview";
import { applyRules, dropDraft, rulesStores } from "@/lib/ledger/rules-store";
import { settingsStores } from "@/lib/ledger/settings-store";
import { momentNow } from "@/lib/ledger/shown-time";
import type { PipelineKey } from "@/lib/ledger/types";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { Page } from "../shell/Page";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { PageEmpty, PageFailed, PageLoading, usePageState } from "../states/PageStates";
import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";

import { RuleLeaveOut } from "./RuleLeaveOut";
import { RuleMissed } from "./RuleMissed";
import { RulePreview } from "./RulePreview";
import { RuleSay } from "./RuleSay";
import { RuleSliders } from "./RuleSliders";
import { RuleVersions } from "./RuleVersions";

const LIST: Record<PipelineKey, string> = {
  find: "companies",
  job: "jobs",
  meet: "people",
  map: "market",
};

const LIST_CHANGED = "Saved. Your list changed with it";
const SAVED: Record<PipelineKey, string> = {
  find: LIST_CHANGED,
  job: LIST_CHANGED,
  meet: LIST_CHANGED,
  map: "Saved. Your market map changed with it",
};

function savedText(pipeline: PipelineKey, rules: Rules): string {
  const coming = pipeline === "map" ? marketWith(rules).coming : [];
  return coming.length
    ? `Saved. ${comingLine(coming, settingsStores.of(pipeline).get())}`
    : SAVED[pipeline];
}

export function RulesPage({ state }: LedgerPageProps) {
  const { pipeline } = usePipeline();
  const { items } = useWork();
  const { saved, draft } = useStore(rulesStores.of(pipeline));
  const { view, retry, leave } = usePageState(state);
  const next = draft ?? saved;

  const use = () => {
    const undoRules = applyRules(pipeline, next, items, momentNow());
    const undoFacts = matchNever(pipeline);
    showToast(savedText(pipeline, next), () => {
      undoFacts();
      undoRules();
    });
  };

  return (
    <Page
      title="How we choose"
      icon="filter"
      tip={`Move a slider and see your ${LIST[pipeline]} change`}
      actions={
        view === "ready" && draft ? (
          <>
            <Button
              icon="undo"
              onClick={() => showToast("Back to the rules in use", dropDraft(pipeline))}
            >
              Go back to before
            </Button>
            <Button look="primary" icon="check" onClick={use}>
              Use these from now on
            </Button>
          </>
        ) : null
      }
    >
      {view === "load" ? <PageLoading shape="rules" /> : null}
      {view === "fail" ? <PageFailed page="rules" onRetry={retry} /> : null}
      {view === "empty" ? <PageEmpty page="rules" onStart={leave} /> : null}
      {view === "ready" ? (
        <div className="rlg">
          <div>
            <RuleSliders rules={next} />
            <RuleLeaveOut rules={next} />
            <RuleSay rules={next} />
            <RuleVersions />
          </div>
          <div>
            <RulePreview saved={saved} next={next} changed={draft !== null} />
            <RuleMissed rules={next} />
          </div>
        </div>
      ) : null}
    </Page>
  );
}
