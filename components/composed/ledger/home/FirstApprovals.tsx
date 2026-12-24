"use client";

import { sessionStore, startPipeline } from "@/lib/ledger/session";
import { useStore } from "@/lib/ledger/use-store";
import { firstApprovals } from "@/lib/ledger/work-approvals";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { useLeaveState } from "../states/use-page-state";
import { Button } from "../ui/Button";
import { CompanyMark } from "../ui/CompanyMark";

import { Decide } from "./Decide";

export function FirstApprovals({ running }: { running: boolean }) {
  const { pipeline, info } = usePipeline();
  const work = useWork();
  const isFirstDay = useStore(sessionStore).firstDay.includes(pipeline);
  const leave = useLeaveState();
  const list = firstApprovals(pipeline, work);
  const titles = info.firstApprovals.map((entry) => entry.title);

  const finish = () => {
    if (isFirstDay) startPipeline(pipeline, false);
    leave();
  };

  return (
    <section className="bxs">
      <h2>Needs your yes</h2>
      {running ? (
        <p className="mu">
          Your first {info.draftWord} shows here when it is written. You can look around until then.
        </p>
      ) : null}
      {!running && list.length ? (
        <ul className="ny">
          {list.map((approval, index) => (
            <li key={approval.id}>
              <CompanyMark index={titles.indexOf(approval.title)} size={30} />
              <div>
                <b>{approval.title}</b>
                <small>{approval.why}</small>
              </div>
              <Decide approval={approval} primary={index === 0} />
            </li>
          ))}
        </ul>
      ) : null}
      {!running && !list.length ? (
        <>
          <p className="mu">You answered everything. From now on Home shows your day.</p>
          <div className="rw">
            <Button look="primary" icon="home" onClick={finish}>
              Open my day
            </Button>
          </div>
        </>
      ) : null}
    </section>
  );
}
