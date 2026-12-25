"use client";

import { useEffect, useRef, useState } from "react";

import { applyWishes } from "@/lib/ledger/setup-wishes";
import { readWishes } from "@/lib/ledger/setup-rewrite";
import type { FinishedLetter } from "@/lib/ledger/setup-letters";
import { showToast } from "@/lib/ledger/ui-store";
import { changeWords, wordsStores } from "@/lib/ledger/words-store";
import { useStore } from "@/lib/ledger/use-store";

import { Button } from "../../ui/Button";
import { Icon } from "../../ui/Icon";
import { SpeakField } from "../SpeakField";
import { exampleVoice } from "../use-dictation";

import type { First } from "./use-first";

const TONES = [
  ["As written", ""],
  ["Shorter", "Shorter"],
  ["Warmer", "Warmer"],
] as const;
const SPOKEN = "Say that I am free on Tuesday or Wednesday";

interface Done {
  text: string;
  wish: string;
  undo: () => void;
}

/** Change the message with a ready choice, a typed line or by talking. */
export function Refine({ first, text }: { first: First; text: FinishedLetter }) {
  const { letter, patch, pipeline, state } = first;
  const { own } = useStore(wordsStores.of(pipeline));
  const [wish, setWish] = useState("");
  const [done, setDone] = useState<Done | null>(null);
  const [problem, setProblem] = useState("");
  const answer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (problem || done) answer.current?.scrollIntoView({ block: "nearest" });
  }, [problem, done]);

  const setTone = (tone: typeof letter.tone) => {
    const undo = patch({ tone, edited: null, removed: [] });
    setDone(null);
    setProblem("");
    if (letter.edited !== null) showToast("Your own words were replaced", undo);
  };
  const change = (value: string) => {
    const found = readWishes(value, text.lines);
    const missed = found.find((entry) => entry.kind === "unknown");
    const { part, said } = applyWishes(letter, text.lines, found);
    const why = said.length ? missed?.why.replace(", so nothing changed", "") : missed?.why;
    setProblem(why ?? (said.length ? "" : "It is like that already."));
    if (!said.length) return setDone(null);
    setDone({ text: said.join(" "), wish: value.trim(), undo: patch(part) });
    setWish("");
    first.settle();
  };

  return (
    <div className="rf">
      <h2>Change how it sounds</h2>
      <div className="cks">
        {TONES.map(([name, tone]) => {
          const on = letter.tone === tone && letter.edited === null;
          return (
            <button
              key={name}
              type="button"
              className={`ck ${on ? "on" : ""}`}
              aria-pressed={on}
              onClick={() => setTone(tone)}
            >
              {name}
            </button>
          );
        })}
      </div>
      <SpeakField
        label="Say what to change"
        placeholder="Or say what to change"
        value={wish}
        onChange={setWish}
        onSubmit={change}
        example={SPOKEN}
        voice={state === "voice2" ? exampleVoice(SPOKEN) : undefined}
        action={
          <Button disabled={!wish.trim()} onClick={() => change(wish)}>
            Change it
          </Button>
        }
      />
      <div className="rfa" ref={answer} role="status">
        {problem ? <p className="fn vnote">{problem}</p> : null}
        {done ? (
          <div className="sr1">
            <Icon name="check" size={15} />
            <span>
              {done.text}{" "}
              <button
                type="button"
                className="lk"
                onClick={() => {
                  done.undo();
                  setDone(null);
                }}
              >
                Undo
              </button>
            </span>
            <span className="gx" />
            {own.includes(done.wish) ? (
              <span className="mu">Saved to your writing rules</span>
            ) : (
              <button
                type="button"
                className="lk"
                onClick={() =>
                  changeWords(pipeline, { own: [...own, done.wish] }, `New rule: ${done.wish}`)
                }
              >
                Always write it this way
              </button>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
