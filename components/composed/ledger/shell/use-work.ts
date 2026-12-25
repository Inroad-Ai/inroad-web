"use client";

import { useMemo } from "react";

import { followRules } from "@/lib/ledger/rules-order";
import { rulesStores } from "@/lib/ledger/rules-store";
import { useStore } from "@/lib/ledger/use-store";
import { followWords } from "@/lib/ledger/words-apply";
import { wordsStores } from "@/lib/ledger/words-store";
import { workStore } from "@/lib/ledger/work";
import type { Work } from "@/lib/ledger/work";

import { usePipeline } from "./PipelineContext";

/** Everything in this pipeline that the person can change, always up to date. */
export function useWork(): Work {
  const { pipeline } = usePipeline();
  const work = useStore(workStore(pipeline));
  const { saved } = useStore(rulesStores.of(pipeline));
  const words = useStore(wordsStores.of(pipeline));
  return useMemo(() => {
    const items = followRules(pipeline, work.items, saved);
    const messages = followWords(pipeline, work, words);
    return items === work.items && messages === work.messages ? work : { ...work, items, messages };
  }, [pipeline, work, saved, words]);
}
