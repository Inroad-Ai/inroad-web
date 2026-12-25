"use client";

import { INFO } from "@/lib/ledger/data";
import { sessionStore } from "@/lib/ledger/session";
import { isExample } from "@/lib/ledger/setup-facts";
import { asksOwn } from "@/lib/ledger/setup-own-facts";
import { hasRun, swapRequests } from "@/lib/ledger/setup-run";
import { stepName } from "@/lib/ledger/setup-steps";
import { setupStore, signature } from "@/lib/ledger/setup-store";
import { doneTitle, workTitle } from "@/lib/ledger/setup-view";
import type { LiveKind } from "@/lib/ledger/setup-view";
import { useStore } from "@/lib/ledger/use-store";

import { Button } from "../../ui/Button";
import { Icon } from "../../ui/Icon";
import type { SetupPageProps } from "../page-props";
import { SetupBar } from "../SetupBar";
import { SetupFrame } from "../SetupFrame";

import { LiveExtra } from "./LiveExtra";
import { LiveFacts } from "./LiveFacts";
import { LiveFooter } from "./LiveFooter";
import { LiveLog } from "./LiveLog";
import { LiveNotice } from "./LiveNotice";
import { LiveQuestions } from "./LiveQuestions";
import { LiveTable } from "./LiveTable";
import { NothingFits } from "./NothingFits";
import { useLive } from "./use-live";
import type { Live } from "./use-live";

const PAUSED: Partial<Record<LiveKind, string>> = {
  stopped: "Stopped",
  offline: "Waiting for your connection",
  none: "Search finished",
  blocked: "Waiting for you",
  nosite: "Waiting for you",
  failed: "Paused",
};

function statusLine({ pipeline, run, kind, at, done }: Live): string {
  const { draftWord, logs } = INFO[pipeline];
  if (done) return `Your first ${draftWord} is written.`;
  const step = kind === "slow" ? 2 : logs.findLastIndex((log) => at >= log.at);
  return PAUSED[kind] ?? stepName(pipeline, run, Math.max(0, step));
}

function FirstMessageNote({ live: { pipeline, at } }: { live: Live }) {
  const { draftWord, logs } = INFO[pipeline];
  return (
    <section className="bxs nx">
      <Icon name="mail" size={18} />
      <div>
        <b>Your first {draftWord}</b>
        <small>
          {at >= (logs.at(-1)?.at ?? 0)
            ? "Writing it now"
            : "We write it as soon as we know who it is for"}
        </small>
      </div>
    </section>
  );
}

export function LiveResults({ pipeline: asked, state }: SetupPageProps) {
  const setup = useStore(setupStore);
  const { email } = useStore(sessionStore);
  const pipeline = asked ?? setup.current ?? "find";
  const live = useLive(pipeline, state);
  const { run, kind, working, done } = live;
  const asks = kind === "blocked" || kind === "nosite";
  const sample = (hasRun(run) || state !== "") && !isExample(pipeline, run);
  const person = signature(pipeline, email, setup.name, asksOwn(pipeline, run));
  return (
    <SetupFrame pipeline={pipeline}>
      <SetupBar step="live" pipeline={pipeline} state={state} reached={done ? 2 : 1} />
      <main className="lv">
        <div className="lh">
          <div>
            <h1>{done ? doneTitle(pipeline, run) : workTitle(pipeline, run, person)}</h1>
            <p className={`ld ${working ? "wk" : ""}`} aria-live="polite">
              {working ? <span className="sn" /> : null}
              {statusLine(live)}
            </p>
          </div>
          <span className="gx" />
          {working ? (
            <Button icon="stop" onClick={live.stop}>
              Stop
            </Button>
          ) : null}
        </div>
        {sample || run.earlier ? (
          <p className="fn lvq">
            {sample
              ? `${run.text ? `You asked “${run.text.replace(/[.\s]+$/, "")}”. ` : ""}This preview does not search yet, so ${asks ? "you will get example results. " : "the steps and results below are an example. "}`
              : ""}
            {run.earlier ? (
              <button type="button" className="lk" onClick={() => swapRequests(pipeline)}>
                Open your earlier request again
              </button>
            ) : null}
          </p>
        ) : null}
        <div className="lg2">
          <aside aria-label="Progress and facts">
            <LiveLog live={live} />
            <LiveFacts live={live} startEditing={state === "edit"} />
          </aside>
          <div className="rr">
            <LiveNotice live={live} email={email} />
            {asks ? (
              <LiveQuestions key={kind} live={live} />
            ) : kind === "none" ? (
              <NothingFits live={live} />
            ) : (
              <>
                <LiveExtra live={live} />
                <LiveTable live={live} />
                {working ? <FirstMessageNote live={live} /> : null}
              </>
            )}
          </div>
        </div>
      </main>
      {done ? <LiveFooter live={live} /> : null}
    </SetupFrame>
  );
}
