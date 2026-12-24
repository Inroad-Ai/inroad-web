"use client";

import { canUndo, takeBack } from "@/lib/ledger/history-undo";
import type { HistoryEntry } from "@/lib/ledger/types";
import { showToast } from "@/lib/ledger/ui-store";

import { usePipeline } from "../shell/PipelineContext";
import { useLedgerAction } from "../shell/use-ledger-action";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

interface HistoryRowProps {
  entry: HistoryEntry;
  picked: boolean;
  undone: boolean;
  onPick: () => void;
}

export function HistoryRow({ entry, picked, undone, onPick }: HistoryRowProps) {
  const { pipeline } = usePipeline();
  const act = useLedgerAction();
  const byYou = entry.by === "You";
  const flip = () =>
    showToast(takeBack(pipeline, entry, !undone), () => takeBack(pipeline, entry, undone));
  return (
    <div className={`hsr ${picked ? "on" : ""}`}>
      <button type="button" aria-pressed={picked} onClick={onPick}>
        <small className="tm0">{entry.time.replace("Yesterday ", "")}</small>
        <i className={`ico ${byYou ? "bl" : ""}`}>
          <Icon name={byYou ? "user" : "bolt"} size={15} />
        </i>
        <span>
          <b>{entry.title}</b>
          <small>{undone ? "Taken back" : entry.detail}</small>
        </span>
        <small>{entry.by}</small>
      </button>
      {canUndo(entry) ? (
        <Button small onClick={flip} aria-label={`${undone ? "Do again" : "Undo"}: ${entry.title}`}>
          {undone ? "Do again" : "Undo"}
        </Button>
      ) : entry.action.kind === "none" || entry.action.kind === "undo" ? null : (
        <Button small onClick={() => act(entry.action)} aria-label={`Open: ${entry.title}`}>
          Open
        </Button>
      )}
    </div>
  );
}
