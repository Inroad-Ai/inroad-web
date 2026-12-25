"use client";

import { copyText } from "@/lib/ledger/own-files";
import {
  introKey,
  introStore,
  introText,
  INTRO_LENGTHS,
  INTRO_TONES,
  secondsToSay,
} from "@/lib/ledger/own-intro";
import type { Intro } from "@/lib/ledger/own-intro";
import { settingsStores } from "@/lib/ledger/settings-store";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import { useState } from "react";

import { useSpeak } from "../ask/use-speak";
import { useFirstDay } from "../shell/use-first-day";
import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { Face } from "../ui/Face";

import { IntroAsk } from "./IntroAsk";
import { IntroPractice } from "./IntroPractice";
import { IntroQuestions } from "./IntroQuestions";
import { IntroSide } from "./IntroSide";
import { OwnPage } from "./OwnPage";

/** What to say when somebody asks: and what do you do? */
export function IntroPage({ state }: LedgerPageProps) {
  const { fresh } = useFirstDay();
  const { name } = useStore(settingsStores.of("meet"));
  const intro = useStore(introStore);
  const { speaking, speak, stop } = useSpeak();
  const [practising, setPractising] = useState(false);
  const text = introText(intro);
  const seconds = secondsToSay(text);
  const set = (part: Partial<Intro>) => {
    stop();
    setPractising(false);
    introStore.set((current) => ({ ...current, ...part }));
  };
  const read = () => {
    if (speaking) stop();
    else if (!speak(text)) showToast("This browser has no voice. Read it out yourself for now");
  };
  const copy = async () =>
    showToast((await copyText(text)) ? "Copied" : "Your browser did not let us copy");
  const changed = intro.own[introKey(intro)] !== undefined;
  return (
    <OwnPage
      page="intro"
      title="Your introduction"
      icon="user"
      tip="What you say when they ask: and what do you do?"
      state={state}
      actions={
        <Button icon={speaking ? "stop" : "play"} onClick={read}>
          {speaking ? "Stop reading" : "Hear it read out"}
        </Button>
      }
    >
      <div className="hg2">
        <div>
          <div className="vws big3" role="tablist" aria-label="How long">
            {INTRO_LENGTHS.map((entry, index) => (
              <button
                key={entry.name}
                type="button"
                role="tab"
                aria-selected={intro.length === index}
                onClick={() => set({ length: index })}
              >
                {entry.name}
                <small>{entry.where}</small>
              </button>
            ))}
          </div>
          <section className="int" aria-label="Your words">
            <Face name={name} size={52} />
            <p>{text}</p>
            {practising ? (
              <IntroPractice seconds={seconds} onDone={() => setPractising(false)} />
            ) : (
              <div className="f1">
                <Chip tone="no">{`${seconds} seconds to say`}</Chip>
                <span className="gx" />
                <Button
                  look="primary"
                  icon="mic"
                  onClick={() => {
                    stop();
                    setPractising(true);
                  }}
                >
                  Practise out loud
                </Button>
                <Button icon="copy" onClick={() => void copy()}>
                  Copy
                </Button>
              </div>
            )}
          </section>
          <div className="rf">
            <h2>Change how it sounds</h2>
            <div className="cks">
              {INTRO_TONES.map((tone, index) => (
                <button
                  key={tone}
                  type="button"
                  className={`ck ${intro.tone === index ? "on" : ""}`}
                  aria-pressed={intro.tone === index}
                  onClick={() => set({ tone: index })}
                >
                  {tone}
                </button>
              ))}
            </div>
            <IntroAsk intro={intro} changed={changed} onChange={set} />
          </div>
          <IntroQuestions fresh={fresh} />
        </div>
        <IntroSide fresh={fresh} intro={intro} />
      </div>
    </OwnPage>
  );
}
