"use client";

import { isNewAccount } from "@/lib/ledger/account";
import { sessionStore } from "@/lib/ledger/session";
import { useStore } from "@/lib/ledger/use-store";
import { finishCheck } from "@/lib/ledger/work-new";

import { AskBar } from "../shell/AskBar";
import { CheckButton } from "../shell/CheckButton";
import { Page } from "../shell/Page";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { usePageState } from "../states/PageStates";
import type { LedgerPageProps } from "../states/page-props";

import { DeleteLine } from "./DeleteLine";
import { FirstDay } from "./FirstDay";
import type { FirstView } from "./FirstDay";
import { HomeBody } from "./HomeBody";
import { HomeFailed } from "./HomeFailed";
import { useWorking } from "./use-working";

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
  const work = useWork();
  const { writing } = useWorking();
  const fresh = isNewAccount(work);
  const asked = FIRST_VIEWS[view] ?? (firstDay && view === "ready" ? "first" : undefined);
  const written = work.messages.length > 0 || writing === false;
  const shown = fresh && asked ? (written ? "first" : "run") : asked;
  const first =
    fresh && work.items.length === 0 && !["load", "fail"].includes(view) ? "empty" : shown;

  if (first) {
    return (
      <Page title="Home" icon="home" className="hb1" actions={<CheckButton onDone={finishCheck} />}>
        <DeleteLine />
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
      <DeleteLine />
      {view === "fail" ? <HomeFailed onRetry={retry} /> : <HomeBody loading={view === "load"} />}
    </Page>
  );
}
