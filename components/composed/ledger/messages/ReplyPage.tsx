"use client";

import { useSearchParams } from "next/navigation";

import { openPanel } from "@/lib/ledger/ui-store";
import { threadCompany, threadFor, threadId } from "@/lib/ledger/work-threads";

import { Page } from "../shell/Page";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { PageEmpty } from "../states/PageEmpty";
import { PageFailed } from "../states/PageFailed";
import { PageLoading } from "../states/PageLoading";
import { usePageState } from "../states/PageStates";
import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";

import { ReplyDesk } from "./ReplyDesk";

export function ReplyPage({ state }: LedgerPageProps) {
  const { pipeline } = usePipeline();
  const { items } = useWork();
  const id = threadId(pipeline, useSearchParams().get("about") ?? "");
  const { view, retry } = usePageState(state);
  const thread = threadFor(pipeline, id);
  const names = [thread.who, threadCompany(thread)];
  const item = items.find((entry) => names.includes(entry.name));

  const body = () => {
    if (view === "load") return <PageLoading shape="reply" />;
    if (view === "fail") return <PageFailed page="reply" onRetry={retry} />;
    if (view === "empty") return <PageEmpty page="reply" />;
    return <ReplyDesk key={id} id={id} />;
  };
  return (
    <Page
      title={thread.who}
      icon="chat"
      back="home"
      className={view === "empty" || view === "fail" ? undefined : "wr0"}
      actions={
        item ? (
          <Button icon="clock" onClick={() => openPanel("item", String(item.index))}>
            See the whole story
          </Button>
        ) : null
      }
    >
      {body()}
    </Page>
  );
}
