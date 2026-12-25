"use client";

import { useState } from "react";

import { ownWords } from "@/lib/ledger/draft-own";
import { settingsStores } from "@/lib/ledger/settings-store";
import { useStore } from "@/lib/ledger/use-store";
import { sendWindow, writeExample } from "@/lib/ledger/words-example";
import { NO_RULES } from "@/lib/ledger/words-store";
import type { Words } from "@/lib/ledger/words-store";
import { waitingMessages, workStore } from "@/lib/ledger/work";

import { usePipeline } from "../shell/PipelineContext";
import { useFirstDay } from "../shell/use-first-day";
import { Chip } from "../ui/Chip";

const SHORT = 60;

/** The next message, written again at once each time a rule changes. */
export function WordExample({ words, thing }: { words: Words; thing: string }) {
  const { pipeline, data } = usePipeline();
  const settings = useStore(settingsStores.of(pipeline));
  const [before, setBefore] = useState(false);
  const work = useStore(workStore(pipeline));
  const { own: asked } = useFirstDay();
  // A text that was written by hand does not follow the rules, so it cannot show them.
  const waiting = waitingMessages(work).filter((message) => message.touched !== "text");
  const message = waiting.find((entry) => entry.draft.to === data.draft.to) ?? waiting[0];
  const draft = message?.draft ?? ownWords(pipeline, data.draft);
  const own = message?.touched === "wishes" || Boolean(work.setupRows);
  const shown = writeExample(pipeline, draft, before ? NO_RULES : words, settings, own);
  return (
    <>
      <div className="sh1 pv1">
        <h2>
          The {thing} to {draft.to}, {before ? "without your rules" : "with these rules"}
        </h2>
        {asked || (!message && work.setupRows) ? <Chip tone="no">Example</Chip> : null}
        <span className="gx" />
        <div className="vws s" role="group" aria-label="Before and after your rules">
          <button type="button" aria-pressed={before} onClick={() => setBefore(true)}>
            Before
          </button>
          <button type="button" aria-pressed={!before} onClick={() => setBefore(false)}>
            After
          </button>
        </div>
        <Chip tone={shown.words < SHORT ? "gr" : "no"}>{`${shown.words} words`}</Chip>
      </div>
      <div className="ml" aria-live="polite">
        <div className="mr">
          <span>To</span>
          <b>{draft.to}</b>
          <span className="mu">{draft.role}</span>
        </div>
        <div className="mr">
          <span>Subject</span>
          <b>{draft.subject}</b>
        </div>
        <div className="mb">
          {[shown.greeting, ...shown.lines, ...shown.end].map((line, index) => (
            <p key={`${index}-${line.text}`} className={line.fresh && !before ? "nw1" : undefined}>
              {line.text}
            </p>
          ))}
        </div>
      </div>
      <p className="fn wsw">
        {sendWindow(
          settings.days,
          words.noFriday && !before,
          settings.lookAt,
          settings.sendUntil + 1,
        )}
      </p>
    </>
  );
}
