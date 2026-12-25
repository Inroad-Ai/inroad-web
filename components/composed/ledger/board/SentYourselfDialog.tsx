"use client";

import { closeDialog, showToast, uiStore } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import { moveTo } from "@/lib/ledger/work-keep";
import { placeFrom, stopForCard, stopReason } from "@/lib/ledger/work-self";

import { Dialog } from "../overlays/Dialog";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";

export const SENT_YOURSELF = "sent-yourself";

/** A card can only leave the first column when its message went out. Here we can not send it. */
export function SentYourselfDialog() {
  const { pipeline, info } = usePipeline();
  const { board } = useWork();
  const { dialog } = useStore(uiStore);
  const place = dialog?.name === SENT_YOURSELF ? placeFrom(dialog.arg) : null;
  const [first] = board;
  const card = first?.cards.find((entry) => entry.id === place?.cardId);
  const to = board.find((column) => column.id === place?.columnId);
  const stop = place ? stopForCard(pipeline, place.cardId, place.columnId) : null;
  if (!first || !place || !card || !to || !stop) return null;

  const sent = () => {
    closeDialog();
    const undo = moveTo(pipeline, card, place.columnId, place.at, true);
    showToast(`${card.name} moved to ${to.name}. You sent it yourself`, undo);
  };
  return (
    <Dialog
      title="Did you send this yourself?"
      actions={
        <>
          <Button look="primary" onClick={sent}>
            Yes, I sent it
          </Button>
          <Button onClick={closeDialog}>No, keep it in {first.name}</Button>
        </>
      }
    >
      {stopReason(stop)} The {info.draftWord} to {card.name} is still here.
    </Dialog>
  );
}
