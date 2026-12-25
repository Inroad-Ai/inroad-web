"use client";

import { useSearchParams } from "next/navigation";

import { liveRuns } from "@/lib/ledger/live-run";
import { nothingYet } from "@/lib/ledger/nothing-yet";
import { briefStore } from "@/lib/ledger/own-brief";
import type { PageKey } from "@/lib/ledger/types";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";

/** Whether this page has nothing to show because the person started today. */
export function useNothingYet(page: PageKey): boolean {
  const { pipeline } = usePipeline();
  const work = useWork();
  const live = useStore(liveRuns.of(pipeline));
  const brief = useStore(briefStore);
  const about = useSearchParams().get("about") ?? "";
  return nothingYet(pipeline, page, { work, live, brief }, about);
}
