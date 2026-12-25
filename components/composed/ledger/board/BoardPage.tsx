"use client";

import { useRouter } from "next/navigation";

import { isNewAccount } from "@/lib/ledger/account";
import { pageHref } from "@/lib/ledger/routes";
import { openPanel } from "@/lib/ledger/ui-store";
import { BOARD_COPY, boardLead } from "@/lib/ledger/work-board";
import { waitingMessages } from "@/lib/ledger/work";
import { boardNoteNow } from "@/lib/ledger/work-truth";

import { Page } from "../shell/Page";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { PageEmpty } from "../states/PageEmpty";
import { PageFailed } from "../states/PageFailed";
import { PageLoading } from "../states/PageLoading";
import { usePageState } from "../states/PageStates";
import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

import { Column } from "./Column";
import { SentYourselfDialog } from "./SentYourselfDialog";
import { useBoardDrag } from "./use-board-drag";

export function BoardPage({ state }: LedgerPageProps) {
  const { pipeline, info, data } = usePipeline();
  const work = useWork();
  const router = useRouter();
  const { view, retry } = usePageState(state);
  const drag = useBoardDrag();
  const copy = BOARD_COPY[pipeline];
  const waiting = waitingMessages(work).length;
  const nothing = work.board.every((column) => column.cards.length === 0);
  const go = (page: "write" | "list") => router.push(pageHref(pipeline, page));

  const body = () => {
    if (view === "load") return <PageLoading shape="board" />;
    if (view === "fail") return <PageFailed page="board" onRetry={retry} />;
    if (view === "empty" || nothing) return <PageEmpty page="board" />;
    return (
      <>
        <div className="bdh">
          <h2 className="big2">{boardLead(pipeline, work)}</h2>
          <span className="gx" />
          <div className="vws" role="group" aria-label="How to show it">
            <button type="button" className="on" aria-pressed="true">
              By stage
            </button>
            <button type="button" aria-pressed="false" onClick={() => go("list")}>
              As a list
            </button>
          </div>
        </div>
        <div className={`bdg n${work.board.length}`}>
          {work.board.map((column, index) => (
            <Column key={column.id} column={column} index={index} drag={drag} />
          ))}
        </div>
        <div className="bdx">
          <Icon name="info" size={16} />
          <span>{boardNoteNow(pipeline, work, data.boardNote)}</span>
          <span className="gx" />
          {isNewAccount(work) ? null : (
            <Button small onClick={() => openPanel("lost")}>
              {copy.lost}
            </Button>
          )}
        </div>
        <SentYourselfDialog />
      </>
    );
  };
  return (
    <Page
      title={data.pageNames.board}
      icon="cols"
      tip={copy.tip}
      className="ful bdp"
      actions={
        waiting > 0 && view !== "empty" ? (
          <Button look="primary" icon="mail" onClick={() => go("write")}>
            {`Read ${waiting} ${info.draftWord}${waiting === 1 ? "" : "s"}`}
          </Button>
        ) : null
      }
    >
      {body()}
    </Page>
  );
}
