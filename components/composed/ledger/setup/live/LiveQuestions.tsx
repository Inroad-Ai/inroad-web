"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import { INFO, STATES } from "@/lib/ledger/data";
import { fileProblem, FILE_TYPES } from "@/lib/ledger/setup-checks";
import { typedAnswers } from "@/lib/ledger/setup-typed";
import { answersOf, questionsFor } from "@/lib/ledger/setup-questions";
import { useStore } from "@/lib/ledger/use-store";

import { Button } from "../../ui/Button";
import { Icon } from "../../ui/Icon";
import { ExampleCard } from "../ExampleCard";

import type { Live } from "./use-live";

/** Two short questions, for when there is nothing we can read. */
export function LiveQuestions({ live }: { live: Live }) {
  const { pipeline, kind, run } = live;
  const { noSite, blocked } = STATES[pipeline];
  const ask = questionsFor(pipeline, run);
  const picker = useRef<HTMLInputElement>(null);
  const saved = useStore(typedAnswers.of(pipeline));
  const mine = saved.text === run.text && run.text !== "";
  const first = mine ? saved.first : ask.firstValue;
  const second = mine ? saved.second : ask.secondValue;
  const write = (part: { first?: string; second?: string }) =>
    typedAnswers.of(pipeline).set({ text: run.text, first, second, ...part });
  /** What the request already says is not asked again. */
  const asksSecond = ask.secondValue === "";
  const [tried, setTried] = useState(false);
  const [trying, setTrying] = useState(false);
  const [note, setNote] = useState("");
  const addsFile = pipeline === "job" || pipeline === "map";

  useEffect(() => {
    if (!trying) return;
    const timer = window.setTimeout(() => {
      setTrying(false);
      setNote("It still asks for a human check. Two answers here are enough.");
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [trying]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (!first.trim() || !second.trim()) return;
    live.goOn(answersOf(pipeline, run, first.trim(), second.trim()), 0);
  };
  const again = () => {
    if (addsFile) return picker.current?.click();
    if (pipeline === "meet") return live.changeRequest();
    setTrying(true);
    setNote("");
  };
  const addFile = (file: File | undefined) => {
    if (!file) return;
    const problem = fileProblem(file);
    if (problem)
      return setNote(
        problem === "big"
          ? "This file is over 10 MB. Add a smaller one."
          : "We cannot read this kind of file. Add a PDF or a Word file.",
      );
    live.goOn({ file: file.name, told: false }, 0);
  };

  return (
    <div className="f2">
      <form className="bxs qf" onSubmit={submit} noValidate>
        <h2>{kind === "nosite" ? ask.title : "Tell us instead"}</h2>
        <label htmlFor="setup-first">{ask.first}</label>
        <input
          id="setup-first"
          className={`in ${tried && !first.trim() ? "er" : ""}`}
          aria-describedby="setup-first-hint"
          aria-invalid={tried && !first.trim()}
          value={first}
          onChange={(event) => write({ first: event.target.value })}
        />
        <small className="hp" id="setup-first-hint">
          {tried && !first.trim()
            ? "Write a few words here"
            : first && first === ask.firstValue
              ? "From what you typed"
              : "A few words are enough"}
        </small>
        {asksSecond ? (
          <>
            <label htmlFor="setup-second">{ask.second}</label>
            <input
              id="setup-second"
              className={`in ${tried && !second.trim() ? "er" : ""}`}
              aria-describedby="setup-second-hint"
              aria-invalid={tried && !second.trim()}
              placeholder={ask.hint}
              value={second}
              onChange={(event) => write({ second: event.target.value })}
            />
            {tried && !second.trim() ? (
              <small className="hp" id="setup-second-hint" role="alert">
                {ask.choices.length ? "Pick one below or write your own" : "Write a few words here"}
              </small>
            ) : null}
            <div className="cks">
              {ask.choices.map((choice) => {
                const on = second === choice;
                return (
                  <button
                    key={choice}
                    type="button"
                    className={`ck ${on ? "on" : ""}`}
                    aria-pressed={on}
                    onClick={() => write({ second: on ? "" : choice })}
                  >
                    <Icon name={on ? "check" : "plus"} size={14} />
                    {choice}
                  </button>
                );
              })}
            </div>
          </>
        ) : null}
        <div className="rw">
          <Button type="submit" look="primary">
            {INFO[pipeline].go}
          </Button>
          {kind === "blocked" ? (
            <Button disabled={trying} onClick={again}>
              {trying ? "Opening it again" : blocked.button}
            </Button>
          ) : (
            <Button onClick={live.changeRequest}>{noSite.other}</Button>
          )}
        </div>
        <input
          ref={picker}
          type="file"
          hidden
          accept={FILE_TYPES}
          onChange={(event) => addFile(event.target.files?.[0])}
        />
        {note ? (
          <p className="fn" role="status">
            {note}
          </p>
        ) : null}
      </form>
      <div>
        <h2 className="h2">What you get after this</h2>
        <ExampleCard pipeline={pipeline} small />
      </div>
    </div>
  );
}
