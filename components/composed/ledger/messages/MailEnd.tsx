"use client";

import { settingsStores } from "@/lib/ledger/settings-store";
import { useStore } from "@/lib/ledger/use-store";
import { endWith } from "@/lib/ledger/words-example";
import { wordsStores } from "@/lib/ledger/words-store";

import { usePipeline } from "../shell/PipelineContext";

/** The end of a message, from Settings and the writing rules. */
export function MailEnd() {
  const { pipeline } = usePipeline();
  const settings = useStore(settingsStores.of(pipeline));
  const words = useStore(wordsStores.of(pipeline));
  return (
    <p className="mend">
      {endWith(words, settings).map((line, at) => (
        <span key={`${at}-${line}`}>{line}</span>
      ))}
    </p>
  );
}
