"use client";

import { isNewAccount } from "@/lib/ledger/account";
import { asksOwn } from "@/lib/ledger/setup-own-facts";
import { runs } from "@/lib/ledger/setup-run";
import { useStore } from "@/lib/ledger/use-store";
import { workStore } from "@/lib/ledger/work";

import { usePipeline } from "./PipelineContext";

/** Whether this is a new account, and whether the person asked for something of their own. */
export function useFirstDay(): { fresh: boolean; own: boolean } {
  const { pipeline } = usePipeline();
  const fresh = isNewAccount(useStore(workStore(pipeline)));
  const run = useStore(runs.of(pipeline));
  return { fresh, own: fresh && asksOwn(pipeline, run) };
}
