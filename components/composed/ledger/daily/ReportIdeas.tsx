"use client";

import { reportStores } from "@/lib/ledger/reports-store";
import { saveSetting } from "@/lib/ledger/settings-store";
import type { Extras } from "@/lib/ledger/types";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";
import { useLedgerAction } from "../shell/use-ledger-action";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

type Idea = Extras["reportIdeas"][number];

const TUESDAY_ONLY = [false, true, false, false, false, false, false];

export function ReportIdeas() {
  const { pipeline, extras } = usePipeline();
  const { used } = useStore(reportStores.of(pipeline));
  const act = useLedgerAction();

  const follow = (idea: Idea) => {
    if (idea.action.kind !== "say") {
      act(idea.action);
      return;
    }
    const undoSetting = saveSetting(
      pipeline,
      pipeline === "meet" ? { days: TUESDAY_ONLY, sendUntil: 11 } : { sendUntil: 9 },
    );
    const undoMark = reportStores.change(pipeline, (choices) => ({
      ...choices,
      used: [...choices.used, idea.title],
    }));
    showToast(idea.action.text, () => {
      undoSetting();
      undoMark();
    });
  };

  return (
    <>
      <h2 className="h2 xh">What to do with this</h2>
      <div className="x3">
        {extras.reportIdeas.map((idea) => (
          <section key={idea.title} className="bxs">
            <i className="ico bl">
              <Icon name={idea.icon} size={16} />
            </i>
            <h3 className="x3h">{idea.title}</h3>
            <p>{idea.why}</p>
            {used.includes(idea.title) ? (
              <Button small icon="check" onClick={() => act({ kind: "setting", index: 1 })}>
                Done. See the times
              </Button>
            ) : (
              <Button small onClick={() => follow(idea)}>
                {idea.label}
              </Button>
            )}
          </section>
        ))}
      </div>
    </>
  );
}
