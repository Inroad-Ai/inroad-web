"use client";

import { NEXT_AUTO, NEXT_KINDS, noteChoices } from "@/lib/ledger/note-choices";
import { nextRun, settingsStores } from "@/lib/ledger/settings-store";
import { taskPlans } from "@/lib/ledger/task-plans";
import { autoIsOn, switchAuto } from "@/lib/ledger/task-reminders";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import { nextIsOver } from "@/lib/ledger/work-settled";
import { autosNow } from "@/lib/ledger/work-truth";

import { useOpenMessage } from "../home/use-open-message";
import { usePipeline } from "../shell/PipelineContext";
import { useLedgerAction } from "../shell/use-ledger-action";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

/** The part of Settings with the work times. */
const HOURS_PART = 1;

export function NextNotices() {
  const { pipeline, extras } = usePipeline();
  const act = useLedgerAction();
  const choices = useStore(noteChoices.of(pipeline));
  const plan = useStore(taskPlans.of(pipeline));
  const settings = useStore(settingsStores.of(pipeline));
  const auto = NEXT_AUTO[pipeline] ?? "";
  const openMessage = useOpenMessage();
  const work = useWork();
  const reminder = autosNow(pipeline, work).find((entry) => entry.title === auto);
  const planned = reminder?.planned;

  return (
    <>
      <h2 className="h2 xh">What reaches you next</h2>
      <section className="bxs ntl">
        {extras.next.map((next, index) => {
          const stops = next.action.kind === "say";
          if ((stops && !reminder) || nextIsOver(work, next.title)) return null;
          const stopped = stops && !planned && !autoIsOn(auto, plan, settings);
          const kind = extras.next.length === 1 ? "fits" : (NEXT_KINDS[pipeline][index] ?? "rest");
          const quiet = !stops && !choices[kind];
          const detail = stopped
            ? "Stopped. Nothing goes out"
            : quiet
              ? "You switched this off, so we stay quiet"
              : stops && planned
                ? "You planned it"
                : next.detail;
          return (
            <div key={next.title} className={`ntr ${stopped || quiet ? "held" : ""}`}>
              <i className="ico bl">
                <Icon name={stopped || quiet ? "pause" : "clock"} size={16} />
              </i>
              <div>
                <b>{next.title}</b>
                <small>{detail}</small>
              </div>
              <small className="tm0">
                {stops && planned
                  ? planned.sendAt
                  : next.action.kind === "setting" && next.action.index === HOURS_PART
                    ? nextRun(settings).replace(" at ", ", ")
                    : next.when}
              </small>
              <Button
                small
                onClick={() => {
                  if (!stops) act(next.action);
                  else if (planned) openMessage(planned.id);
                  else if (stopped) switchAuto(pipeline, auto, true);
                  else showToast("Stopped. Nothing goes out", switchAuto(pipeline, auto, false));
                }}
              >
                {stopped ? "Let it go out" : stops && planned ? "Open it" : next.label}
              </Button>
            </div>
          );
        })}
      </section>
    </>
  );
}
