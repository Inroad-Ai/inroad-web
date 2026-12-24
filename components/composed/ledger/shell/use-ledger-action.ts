"use client";

import { useCallback } from "react";

import { useRouter } from "next/navigation";

import { pageHref, setupHref } from "@/lib/ledger/routes";
import type { LedgerAction } from "@/lib/ledger/types";
import { closeEverything, openPanel, showToast, uiStore } from "@/lib/ledger/ui-store";

import { usePipeline } from "./PipelineContext";

/** Runs what a button in the mock data stands for. */
export function useLedgerAction() {
  const router = useRouter();
  const { pipeline } = usePipeline();
  return useCallback(
    (action: LedgerAction) => {
      switch (action.kind) {
        case "page":
          closeEverything();
          router.push(pageHref(pipeline, action.page, action.state));
          return;
        case "item":
          openPanel("item", String(action.index));
          return;
        case "panel":
          openPanel(action.panel);
          return;
        case "setting":
          closeEverything();
          router.push(`${pageHref(pipeline, "set")}?part=${action.index}`);
          return;
        case "add":
          closeEverything();
          router.push(`${setupHref("say")}?state=second&pipeline=${action.pipeline}`);
          return;
        case "undo":
          uiStore.get().toast?.undo?.();
          return;
        case "say":
          showToast(action.text);
          return;
        case "none":
      }
    },
    [router, pipeline],
  );
}
