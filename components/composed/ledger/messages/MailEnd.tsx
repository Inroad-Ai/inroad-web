"use client";

import { settingsStores } from "@/lib/ledger/settings-store";
import { useStore } from "@/lib/ledger/use-store";
import { endLines } from "@/lib/ledger/work-send";

import { usePipeline } from "../shell/PipelineContext";

/** The end of a message, as the person set it in Settings. */
export function MailEnd() {
  const { pipeline } = usePipeline();
  const settings = useStore(settingsStores.of(pipeline));
  return (
    <p className="mend">
      {endLines(settings).map((line, at) => (
        <span key={`${at}-${line}`}>{line}</span>
      ))}
    </p>
  );
}
