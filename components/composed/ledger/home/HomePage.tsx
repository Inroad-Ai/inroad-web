"use client";

import { sessionStore } from "@/lib/ledger/session";
import { useStore } from "@/lib/ledger/use-store";
import { finishCheck } from "@/lib/ledger/work-new";

import { AskBar } from "../shell/AskBar";
import { CheckButton } from "../shell/CheckButton";
import { Page } from "../shell/Page";
import { usePipeline } from "../shell/PipelineContext";
import { usePageState } from "../states/PageStates";
import type { LedgerPageProps } from "../states/page-props";

import { FirstDay } from "./FirstDay";
import type { FirstView } from "./FirstDay";
import { HomeBody } from "./HomeBody";
import { HomeFailed } from "./HomeFailed";

const PLACEHOLDER = {
  find: "Ask, or say which companies you want",
  job: "Ask, or say which job you want",
  meet: "Ask, or say who you want to meet",
  map: "Ask anything about health tech",
};

const FIRST_VIEWS: Record<string, FirstView> = { first: "first", run: "run", empty: "empty" };

export function HomePage({ state }: LedgerPageProps) {
  const { pipeline } = usePipeline();
  const firstDay = useStore(sessionStore).firstDay.includes(pipeline);
  const { view, retry } = usePageState(state);
  const first = FIRST_VIEWS[view] ?? (firstDay && view === "ready" ? "first" : undefined);

  if (first) {
    return (
      <Page title="Home" icon="home" className="hb1" actions={<CheckButton onDone={finishCheck} />}>
        <FirstDay key={first} view={first} />
      </Page>
    );
  }
  return (
    <Page
      title="Home"
      icon="home"
      actions={<CheckButton onDone={finishCheck} />}
      footer={
        <div className="fab">
          <AskBar placeholder={PLACEHOLDER[pipeline]} />
        </div>
      }
    >
      {view === "fail" ? <HomeFailed onRetry={retry} /> : <HomeBody loading={view === "load"} />}
    </Page>
  );
}
