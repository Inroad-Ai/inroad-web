"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { pageHref } from "@/lib/ledger/routes";

import { Page } from "../shell/Page";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { PageEmpty } from "../states/PageEmpty";
import { PageFailed } from "../states/PageFailed";
import { PageLoading } from "../states/PageLoading";
import { usePageState } from "../states/PageStates";
import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";

import { WriteDesk } from "./WriteDesk";

export function WritePage({ state }: LedgerPageProps) {
  const { pipeline, data } = usePipeline();
  const { messages } = useWork();
  const router = useRouter();
  const asked = useSearchParams().get("message") ?? "";
  const { view, retry } = usePageState(state);

  const body = () => {
    if (view === "load") return <PageLoading shape="write" />;
    if (view === "fail") return <PageFailed page="write" onRetry={retry} />;
    if (view === "empty" || !messages.length) return <PageEmpty page="write" />;
    return <WriteDesk key={asked} asked={asked} justSent={view === "sent"} />;
  };
  return (
    <Page
      title={data.pageNames.write}
      icon="mail"
      tip="Every line shows what it is based on"
      className={view === "empty" || view === "fail" ? undefined : "wr0"}
      actions={
        <Button icon="edit" onClick={() => router.push(pageHref(pipeline, "words"))}>
          How we write
        </Button>
      }
    >
      {body()}
    </Page>
  );
}
