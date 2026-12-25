"use client";

import Link from "next/link";

import { awayText, limitText } from "@/lib/ledger/live-limits";
import { foundAt, goOn, helpersAt, holdRun, lengthText, startRun } from "@/lib/ledger/live-run";
import type { LiveRun } from "@/lib/ledger/live-run";
import { LIVE_SCRIPT, SECOND_PAGE_AT } from "@/lib/ledger/live-script";
import { pageHref } from "@/lib/ledger/routes";
import { nextRun, settingsStores } from "@/lib/ledger/settings-store";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { Page } from "../shell/Page";
import { usePipeline } from "../shell/PipelineContext";
import { PageEmpty, PageFailed, PageLoading, usePageState } from "../states/PageStates";
import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";
import { Info } from "../ui/Info";
import { Section } from "../ui/Section";

import { LiveFound } from "./LiveFound";
import { LiveOrders } from "./LiveOrders";
import { LiveReading } from "./LiveReading";
import { LiveTimeline } from "./LiveTimeline";
import { useLiveRun } from "./use-live-run";

function statusLine(run: LiveRun, seconds: number): string {
  if (run.status === "running") return `Started at ${run.startedAt}, ${lengthText(seconds)} ago`;
  if (run.status === "paused") return `Paused after ${lengthText(seconds)}. We wait for you`;
  if (run.status === "stopped") {
    return `Stopped after ${lengthText(seconds)}. Everything found is kept`;
  }
  return `Done in ${lengthText(seconds)}. Nothing goes out until you read it`;
}

export function LivePage({ state }: LedgerPageProps) {
  const { pipeline, data } = usePipeline();
  const settings = useStore(settingsStores.of(pipeline));
  const { run, seconds } = useLiveRun();
  const { view, retry, leave } = usePageState(state);
  const live = data.live;
  const script = LIVE_SCRIPT[pipeline];
  const moving = run.status === "running";
  const found = foundAt(pipeline, live.found, seconds, run.orders);

  const begin = () => {
    startRun(pipeline, new Date());
    if (view === "empty") leave();
  };
  const stop = () => {
    const undo = holdRun(pipeline, "stopped", Date.now());
    showToast("Stopped. Everything found is kept", undo);
  };

  return (
    <Page
      title="Live work"
      icon="flow"
      tip="You see what each helper reads, while it reads"
      actions={
        view !== "ready" ? null : moving ? (
          <>
            <Button icon="pause" onClick={() => holdRun(pipeline, "paused", Date.now())}>
              Pause
            </Button>
            <Button icon="stop" onClick={stop}>
              Stop for now
            </Button>
          </>
        ) : (
          <>
            {run.status === "paused" ? (
              <Button look="primary" icon="play" onClick={() => goOn(pipeline, Date.now())}>
                Go on
              </Button>
            ) : null}
            <Button look={run.status === "paused" ? "plain" : "primary"} icon="ref" onClick={begin}>
              {run.status === "paused" ? "Start over" : script.start}
            </Button>
          </>
        )
      }
    >
      {view === "load" ? <PageLoading shape="live" /> : null}
      {view === "fail" ? <PageFailed page="live" onRetry={retry} /> : null}
      {view === "empty" ? <PageEmpty page="live" onStart={begin} /> : null}
      {view === "ready" ? (
        <>
          <div className="hh">
            <div>
              <p className="big">{run.status === "done" ? "All read for now" : live.title}</p>
              <p className="ld wk">
                {moving ? <span className="sn" /> : null}
                {statusLine(run, seconds)}
              </p>
            </div>
          </div>
          <div className="hg2 w4">
            <div>
              <Section title={moving ? "Who is working" : "Who worked"}>
                <LiveTimeline
                  helpers={helpersAt(pipeline, live.helpers, seconds)}
                  seconds={seconds}
                  startedAt={run.startedAt}
                  moving={moving}
                />
              </Section>
              <LiveFound found={found} limit={settings.dailyLimit} />
            </div>
            <aside>
              <LiveReading
                page={seconds < SECOND_PAGE_AT ? live.page : script.nextPage}
                moving={moving}
              />
              <LiveOrders orders={run.orders} />
              <Section
                title={
                  <>
                    Next run
                    <Info text={`${limitText(settings.dailyLimit)} ${awayText(settings)}`} />
                  </>
                }
                side={
                  <Link className="lk" href={`${pageHref(pipeline, "set")}?part=1`}>
                    Change
                  </Link>
                }
              >
                <p>{nextRun(settings)}</p>
              </Section>
            </aside>
          </div>
        </>
      ) : null}
    </Page>
  );
}
