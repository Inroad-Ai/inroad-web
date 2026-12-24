"use client";

import { useCallback } from "react";

import { useRouter } from "next/navigation";

import { messageHref } from "@/lib/ledger/own-links";
import { closeEverything } from "@/lib/ledger/ui-store";
import { ensureLetter } from "@/lib/ledger/work-letters";

import { usePipeline } from "../shell/PipelineContext";

/** Opens the message page on one message. Letters that are not written yet are added first. */
export function useOpenMessage() {
  const router = useRouter();
  const { pipeline } = usePipeline();
  return useCallback(
    (id: string) => {
      ensureLetter(pipeline, id);
      closeEverything();
      router.push(messageHref(pipeline, id));
    },
    [router, pipeline],
  );
}
