"use client";

import { DATA, INFO } from "@/lib/ledger/data";
import { openPanel } from "@/lib/ledger/ui-store";

import { usePipeline } from "../shell/PipelineContext";
import { useAsk } from "../shell/use-ask";
import { Button } from "../ui/Button";

import { FirstApprovals } from "./FirstApprovals";
import { FirstAside } from "./FirstAside";
import { FirstTable } from "./FirstTable";
import { NothingYet } from "./NothingYet";
import { ThreeAnswers } from "./ThreeAnswers";

export type FirstView = "first" | "run" | "empty";

/** Home on the day a pipeline starts: ready, still being written, or nothing found yet. */
export function FirstDay({ view }: { view: FirstView }) {
  const { pipeline, info } = usePipeline();
  const ask = useAsk();
  const title = {
    first: `Your pipeline is ready, ${info.firstName}`,
    run: `Welcome, ${info.firstName}`,
    empty: `We are still looking, ${info.firstName}`,
  }[view];
  const isMap = pipeline === "map";
  return (
    <>
      <div className="lh hm1">
        <div>
          <p className="big">{title}</p>
          {view === "first" ? <p className="ld">{info.doneTitle}.</p> : null}
          {view === "run" ? (
            <p className="ld wk" role="status">
              <span className="sn" />
              {INFO[pipeline].logs[4]?.text}. {info.rows.length} {info.unit} so far
            </p>
          ) : null}
          {view === "empty" ? <p className="ld">Nothing fits what you asked for yet.</p> : null}
        </div>
        <span className="gx" />
        {view === "empty" ? (
          <Button icon="edit" onClick={() => openPanel("refine")}>
            Change my request
          </Button>
        ) : (
          <Button
            icon={isMap ? "chat" : "plus"}
            onClick={() =>
              isMap ? ask("What is growing in this market?", info.name) : openPanel("more")
            }
          >
            {isMap ? "Ask about this market" : DATA[pipeline].verbs.more}
          </Button>
        )}
      </div>
      <div className="hg">
        <div>
          {view === "empty" ? (
            <NothingYet />
          ) : (
            <>
              <FirstApprovals running={view === "run"} />
              <FirstTable />
            </>
          )}
        </div>
        <FirstAside />
      </div>
      <ThreeAnswers />
    </>
  );
}
