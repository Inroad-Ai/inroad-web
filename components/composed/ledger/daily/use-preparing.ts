"use client";

import { useEffect } from "react";

import { finishPreparing } from "@/lib/ledger/task-plans";
import type { TaskPlan } from "@/lib/ledger/task-plans";
import type { PipelineKey } from "@/lib/ledger/types";

const PREPARE_TIME = 4000;

/** Finishes the tasks InRoad is getting ready, also after the page was closed and opened again. */
export function usePreparing(pipeline: PipelineKey, prepared: TaskPlan["prepared"]): void {
  const next = Object.keys(prepared).find((id) => prepared[id] === "working");
  useEffect(() => {
    if (!next) return;
    const timer = window.setTimeout(() => finishPreparing(pipeline, next), PREPARE_TIME);
    return () => window.clearTimeout(timer);
  }, [pipeline, next]);
}
