"use client";

import { useMemo } from "react";

import { followRules } from "@/lib/ledger/rules-order";
import { rulesStores } from "@/lib/ledger/rules-store";
import { settingsStores } from "@/lib/ledger/settings-store";
import { shownEntry, shownTime } from "@/lib/ledger/shown-time";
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
  const { city } = useStore(settingsStores.of("find"));
  const { history, notifications } = useMemo(
    () => ({
      history: work.history.map((entry) => shownEntry(entry, city)),
      notifications: work.notifications.map((note) => ({
        ...note,
        time: shownTime(note.time, city),
      })),
    }),
    [work.history, work.notifications, city],
  );
  return useMemo(() => {
    const items = followRules(pipeline, work.items, saved);
    const messages = followWords(pipeline, work, words);
    return { ...work, items, messages, history, notifications };
  }, [pipeline, work, saved, words, history, notifications]);
}
