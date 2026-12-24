"use client";

import { useStore } from "@/lib/ledger/use-store";
import { workStore } from "@/lib/ledger/work";
import type { Work } from "@/lib/ledger/work";

import { usePipeline } from "./PipelineContext";

/** Everything in this pipeline that the person can change, always up to date. */
export function useWork(): Work {
  return useStore(workStore(usePipeline().pipeline));
}
