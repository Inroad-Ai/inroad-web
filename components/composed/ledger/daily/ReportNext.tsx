"use client";

import { useRouter } from "next/navigation";

import { addNote, briefStore, inBrief } from "@/lib/ledger/own-brief";
import { LEARNT, lettersLike } from "@/lib/ledger/reports-ideas";
import { pageHref } from "@/lib/ledger/routes";
import { openPanel, showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { useOpenMessage } from "../home/use-open-message";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";

const NOTE_ID = "report-learnt";

/** The one main button of the report. It names what is still left to do. */
export function ReportNext() {
  const { pipeline, info, data } = usePipeline();
  const work = useWork();
  const brief = useStore(briefStore);
  const router = useRouter();
  const openMessage = useOpenMessage();

  if (pipeline === "map") {
    const added = inBrief(brief, NOTE_ID);
    const add = () =>
      showToast(
        "Added to your brief",
        addNote({ id: NOTE_ID, text: LEARNT.map, source: "Your report" }),
      );
    return (
      <Button look="primary" onClick={added ? () => router.push(pageHref(pipeline, "brief")) : add}>
        {added ? "See it in my brief" : "Add this to my brief"}
      </Button>
    );
  }

  const letters = lettersLike(pipeline, work);
  const only = letters.length === 1 ? letters[0] : undefined;
  if (only)
    return (
      <Button look="primary" onClick={() => openMessage(only.id)}>
        {`Read the ${info.draftWord} to ${only.name}`}
      </Button>
    );
  return (
    <Button look="primary" onClick={() => openPanel(letters.length ? "like" : "more")}>
      {letters.length ? `Read ${letters.length} ${info.draftWord}s like that` : data.verbs.more}
    </Button>
  );
}
