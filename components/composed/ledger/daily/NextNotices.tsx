"use client";

import { NEXT_AUTO, NEXT_KINDS, noteChoices } from "@/lib/ledger/note-choices";
import { setAuto, taskPlans } from "@/lib/ledger/task-plans";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";
import { useLedgerAction } from "../shell/use-ledger-action";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

export function NextNotices() {
  const { pipeline, extras } = usePipeline();
  const act = useLedgerAction();
  const choices = useStore(noteChoices.of(pipeline));
  const plan = useStore(taskPlans.of(pipeline));
  const auto = NEXT_AUTO[pipeline] ?? "";

  return (
    <>
      <h2 className="h2 xh">What reaches you next</h2>
      <section className="bxs ntl">
        {extras.next.map((next, index) => {
          const stops = next.action.kind === "say";
          const stopped = stops && plan.autoOff.includes(auto);
          const kind = NEXT_KINDS[pipeline][index] ?? "rest";
          const quiet = !stops && !choices[kind];
          const detail = stopped
            ? "Stopped. Nothing goes out"
            : quiet
              ? "You switched this off, so we stay quiet"
              : next.detail;
          return (
            <div key={next.title} className={`ntr ${stopped || quiet ? "off" : ""}`}>
              <i className="ico bl">
                <Icon name={stopped || quiet ? "pause" : "clock"} size={16} />
              </i>
              <div>
                <b>{next.title}</b>
                <small>{detail}</small>
              </div>
              <small className="tm0">{next.when}</small>
              <Button
                small
                onClick={() => {
                  if (!stops) act(next.action);
                  else if (stopped) setAuto(pipeline, auto, true);
                  else showToast("Stopped. Nothing goes out", setAuto(pipeline, auto, false));
                }}
              >
                {stopped ? "Let it go out" : next.label}
              </Button>
            </div>
          );
        })}
      </section>
    </>
  );
}
