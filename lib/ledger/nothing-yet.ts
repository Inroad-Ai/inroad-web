import { isNewAccount } from "./account";
import type { LiveRun } from "./live-run";
import type { Brief } from "./own-brief";
import type { PageKey, PipelineKey } from "./types";
import type { Work } from "./work";
import { MAIN_CALL, callFor } from "./work-prep";

interface Account {
  work: Work;
  live: Pick<LiveRun, "startedAt">;
  brief: Pick<Brief, "notes">;
}

/** Pages that a new account has nothing for yet. They show their empty state. */
export function nothingYet(
  pipeline: PipelineKey,
  page: PageKey,
  { work, live, brief }: Account,
  about = "",
): boolean {
  if (!isNewAccount(work)) return false;
  switch (page) {
    case "reply":
    case "done":
    case "reports":
    case "changes":
      return true;
    case "brief":
      return brief.notes.length === 0;
    case "live":
      return live.startedAt === "";
    case "prep": {
      const call = about ? callFor(pipeline, work.items, about) : undefined;
      return !call || call.id === MAIN_CALL;
    }
    default:
      return false;
  }
}
