"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { RunAction } from "@/lib/ledger/actions-run";
import { spaceHeld } from "@/lib/ledger/actions-tour";
import { readCommand } from "@/lib/ledger/actions-voice";
import { askQuestion, changeExchange, chatStore, newChat, openChat } from "@/lib/ledger/chat";
import { plainText } from "@/lib/ledger/chat-rich";
import { useStore } from "@/lib/ledger/use-store";
import { workStore } from "@/lib/ledger/work";
import type { Work } from "@/lib/ledger/work";

import { usePipeline } from "../shell/PipelineContext";

import { useListen } from "./use-listen";
import { useRunAction } from "./use-run-action";
import { useSpeak } from "./use-speak";

export interface VoiceAnswer {
  words: string;
  text: string;
  card?: { name: string; why: string; icon?: string; action?: RunAction };
  button?: { label: string; icon: string; action: RunAction };
  inChat: boolean;
}

/** Time to read "Opening Tasks" before the page changes. */
const LEAVE_MS = 900;

/** The answer names something from the list: show that one as a card. */
function firstNamed({ items }: Work, text: string): VoiceAnswer["card"] {
  const [first] = items
    .filter((item) => text.includes(item.name))
    .sort((a, b) => text.indexOf(a.name) - text.indexOf(b.name));
  return first && { name: first.name, why: first.why, action: { kind: "item", name: first.name } };
}

/** Listens, does or answers what was said, and says the answer out loud. */
export function useVoice() {
  const { pipeline } = usePipeline();
  const run = useRunAction();
  const { speaking, speak, stop: quiet } = useSpeak();
  const [answer, setAnswer] = useState<VoiceAnswer | null>(null);
  const leaving = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(leaving.current), []);

  const hear = useCallback(
    (words: string) => {
      const work = workStore(pipeline).get();
      const command = readCommand(pipeline, work, words);
      const [first] = command.run;
      if (command.leaves && first) {
        setAnswer({ words, text: command.say, inChat: false });
        leaving.current = window.setTimeout(() => run(first), LEAVE_MS);
        return;
      }
      command.run.forEach(run);
      const next: VoiceAnswer = {
        words,
        text: command.say,
        card: command.card,
        button: command.button,
        inChat: Boolean(command.ask),
      };
      if (command.ask) {
        newChat(pipeline);
        askQuestion(pipeline, command.ask);
        const asked = openChat(chatStore(pipeline).get())?.exchanges.at(-1);
        if (asked) {
          changeExchange(pipeline, asked.id, { status: "done" });
          next.text = `${command.say} ${plainText(asked.answer.text)}`.trim();
          next.card = asked.answer.list?.rows[0] ?? firstNamed(work, asked.answer.text);
          next.button = asked.answer.buttons[0];
        }
      }
      setAnswer(next);
      speak(next.text);
    },
    [pipeline, run, speak],
  );

  const { state, words, start, resume, pause, stop } = useListen(hear);
  const listen = useCallback(() => {
    quiet();
    window.clearTimeout(leaving.current);
    setAnswer(null);
    start();
  }, [quiet, start]);
  useEffect(() => {
    start();
  }, [start]);

  const held = useStore(spaceHeld);
  const wasHeld = useRef(held);
  useEffect(() => {
    if (wasHeld.current && !held) stop();
    wasHeld.current = held;
  }, [held, stop]);

  return { state, words, answer, speaking, quiet, hear, listen, resume, pause, stop, run };
}
