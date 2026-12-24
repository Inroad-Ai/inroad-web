"use client";

import { historyAsText, stepsOf } from "@/lib/ledger/history-list";
import { downloadText } from "@/lib/ledger/own-files";
import type { HistoryEntry } from "@/lib/ledger/types";
import { showToast } from "@/lib/ledger/ui-store";
import { changeWork } from "@/lib/ledger/work";

import { usePipeline } from "../shell/PipelineContext";
import { AskMenu } from "../ui/AskMenu";
import { Button } from "../ui/Button";
import { Section } from "../ui/Section";

interface HistoryAsideProps {
  entry: HistoryEntry | undefined;
  entries: HistoryEntry[];
  undone: string[];
}

export function HistoryAside({ entry, entries, undone }: HistoryAsideProps) {
  const { pipeline } = usePipeline();
  const save = () => {
    downloadText("inroad-history.txt", historyAsText(entries, undone));
    showToast("Saved to your downloads");
  };
  const clear = () => {
    const undo = changeWork(pipeline, (work) => ({ ...work, history: [] }));
    showToast("History deleted. Your lists and messages stay", undo);
  };
  return (
    <aside>
      {entry ? (
        <Section title={entry.title}>
          <p className="mu">
            {entry.by}, {entry.time}
          </p>
          <ol className="stp2">
            {stepsOf(entry).map((step) => (
              <li key={step.title}>
                <i />
                <b>{step.title}</b>
                {step.note ? <small>{step.note}</small> : null}
              </li>
            ))}
            {undone.includes(entry.id) ? (
              <li>
                <i />
                <b>You took it back</b>
              </li>
            ) : null}
          </ol>
          <div className="rw">
            <AskMenu id="history" label="Ask about this" about={entry.title} />
          </div>
        </Section>
      ) : null}
      <Section title="Keep">
        <p className="mu">History stays for one year. You can download or delete it.</p>
        <div className="rw">
          <Button small icon="dl" onClick={save}>
            Download history
          </Button>
          <Button small look="quiet" icon="trash" onClick={clear}>
            Delete history
          </Button>
        </div>
      </Section>
    </aside>
  );
}
