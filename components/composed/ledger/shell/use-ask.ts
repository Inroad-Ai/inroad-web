"use client";

import { useCallback } from "react";

import { useRouter } from "next/navigation";

import { pendingQuestion } from "@/lib/ledger/chat";
import { pageHref } from "@/lib/ledger/routes";
import { closeEverything } from "@/lib/ledger/ui-store";

import { usePipeline } from "./PipelineContext";

/** Opens the chat with a question, and with the thing it is about when there is one. */
export function useAsk() {
  const router = useRouter();
  const { pipeline } = usePipeline();
  return useCallback(
    (question: string, about = "") => {
      pendingQuestion.set({ question, about });
      closeEverything();
      router.push(pageHref(pipeline, "ask"));
    },
    [router, pipeline],
  );
}
