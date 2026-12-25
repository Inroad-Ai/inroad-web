"use client";

import { isNewAccount, setupItems } from "@/lib/ledger/account";
import { STATES } from "@/lib/ledger/data";
import { startPipeline } from "@/lib/ledger/session";
import { openPanel, showToast } from "@/lib/ledger/ui-store";
import { workStore } from "@/lib/ledger/work";
import { saveAnswer } from "@/lib/ledger/work-home";
import { addFound } from "@/lib/ledger/work-new";

import { usePipeline } from "../shell/PipelineContext";
import { useLeaveState } from "../states/use-page-state";
import { Button } from "../ui/Button";

const TITLE = {
  find: "No company to show yet",
  job: "No job to show yet",
  meet: "Nobody to show yet",
  map: "Not enough to draw the map yet",
};

/** Nothing fits yet. One change brings the first results. */
export function NothingYet() {
  const { pipeline, info } = usePipeline();
  const leave = useLeaveState();
  const change = (name: string, adds: string) => {
    saveAnswer(pipeline, "What may we change?", name);
    if (isNewAccount(workStore(pipeline).get())) {
      const rows = info.rows.map((_, row) => row);
      addFound(pipeline, setupItems(pipeline, rows));
    }
    startPipeline(pipeline, true);
    leave();
    showToast(`${adds}. Your first ${info.unit} are here`);
  };
  return (
    <section className="bxs qf">
      <h2>{TITLE[pipeline]}</h2>
      <p className="mu">
        We look again tomorrow at 09:00 and email you when one fits. One change can bring results
        now.
      </p>
      <div className="opt">
        {STATES[pipeline].nothing.changes.map((entry) => (
          <button key={entry.name} type="button" onClick={() => change(entry.name, entry.adds)}>
            <b>{entry.name}</b>
            <span>{entry.adds}</span>
          </button>
        ))}
      </div>
      <div className="rw">
        <Button icon="edit" onClick={() => openPanel("refine")}>
          Change my request
        </Button>
      </div>
    </section>
  );
}
