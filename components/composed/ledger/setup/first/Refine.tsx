"use client";

import { useState } from "react";

import { readWish } from "@/lib/ledger/setup-rewrite";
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

  const setTone = (tone: typeof letter.tone) => {
    const undo = patch({ tone, edited: null, removed: [] });
    setDone(null);
    setProblem("");
    if (letter.edited !== null) showToast("Your own words were replaced", undo);
  };
  const change = (value: string) => {
    const result = readWish(value, text.lines);
    setProblem("");
    if (result.kind === "unknown") {
      setDone(null);
      return setProblem(result.why);
    }
    const finish = (said: string, undo: () => void) => {
      setDone({ text: said, wish: value.trim(), undo });
      setWish("");
      first.settle();
    };
    if (result.kind === "tone")
      return finish(
        result.tone ? `Made it ${result.tone.toLowerCase()}.` : "Back to how it was.",
        patch({ tone: result.tone, edited: null }),
      );
    if (result.kind === "subject")
      return finish("Changed the subject.", patch({ subject: result.subject }));
    if (result.kind === "add")
      return finish("Added one line.", patch({ added: [...letter.added, result.line] }));
    const { lines } = result;
    const edited =
      letter.edited
        ?.split(/\n+/)
        .filter((entry) => !lines.includes(entry.trim()))
        .join("\n\n") ?? null;
    return finish(
      lines.length === 1 ? "Took out one line." : `Took out ${lines.length} lines.`,
      patch({
        edited,
        removed: [...letter.removed, ...lines],
        added: letter.added.filter((entry) => !lines.includes(entry)),
      }),
    );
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
      {problem ? (
        <p className="fn vnote" role="status">
          {problem}
        </p>
      ) : null}
      {done ? (
        <div className="sr1" role="status">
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
  );
}
