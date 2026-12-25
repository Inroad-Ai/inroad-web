"use client";

import { isNewAccount } from "@/lib/ledger/account";
import { changesStore, unreadChanges } from "@/lib/ledger/own-changes";
import type { PipelineKey } from "@/lib/ledger/types";
import { useStore } from "@/lib/ledger/use-store";
import { waitingMessages, workStore } from "@/lib/ledger/work";
import { answerStores } from "@/lib/ledger/work-reply";
import { MAIN } from "@/lib/ledger/work-threads";

const ANSWER: Record<PipelineKey, string> = {
  find: "1 answer",
  job: "1 offer",
  meet: "2 to do",
  map: "",
};

/** What waits in another pipeline, in two words. */
export function SwitchWaiting({ pipeline }: { pipeline: PipelineKey }) {
  const work = useStore(workStore(pipeline));
  const answer = useStore(answerStores.of(pipeline))[MAIN];
  const changes = unreadChanges(useStore(changesStore));
  if (!isNewAccount(work)) {
    if (pipeline === "map" && changes)
      return <em>{`${changes} ${changes === 1 ? "change" : "changes"}`}</em>;
    if (pipeline !== "map" && (!answer || answer.status === "open"))
      return <em>{ANSWER[pipeline]}</em>;
  }
  const count = waitingMessages(work).length;
  return count ? <em>{`${count} to read`}</em> : null;
}
