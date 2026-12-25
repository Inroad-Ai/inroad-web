"use client";

import { useRouter } from "next/navigation";

import { resumeStore } from "@/lib/ledger/own-resume";
import { listHref } from "@/lib/ledger/own-links";
import { reportTips } from "@/lib/ledger/reports-ideas";
import type { ReportTip } from "@/lib/ledger/reports-ideas";
import { reportStores } from "@/lib/ledger/reports-store";
import { changeSettings } from "@/lib/ledger/settings-log";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { useOpenMessage } from "../home/use-open-message";
import { usePipeline } from "../shell/PipelineContext";
import { useLedgerAction } from "../shell/use-ledger-action";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

const TUESDAY_ONLY = [false, true, false, false, false, false, false];

export function ReportIdeas() {
  const { pipeline, extras } = usePipeline();
  const { used } = useStore(reportStores.of(pipeline));
  const act = useLedgerAction();
  const openMessage = useOpenMessage();
  const router = useRouter();
  const tips = reportTips(pipeline, extras.reportIdeas, useWork(), useStore(resumeStore));

  const follow = (idea: ReportTip) => {
    if (idea.action.kind === "letter") {
      openMessage(idea.action.id);
      return;
    }
    if (idea.action.kind === "find") {
      router.push(listHref(pipeline, idea.action.word));
      return;
    }
    if (idea.action.kind !== "say") {
      act(idea.action);
      return;
    }
    const undoSetting = changeSettings(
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
        {tips.map((idea) => (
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
