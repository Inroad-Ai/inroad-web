"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";

import { INFO, STATES } from "@/lib/ledger/data";
import { fileProblem, FILE_TYPES } from "@/lib/ledger/setup-checks";
import { fitsExample } from "@/lib/ledger/setup-guess";
import type { Run } from "@/lib/ledger/setup-run";
import type { PipelineKey } from "@/lib/ledger/types";

import { Button } from "../../ui/Button";
import { Icon } from "../../ui/Icon";
import { ExampleCard } from "../ExampleCard";

import type { Live } from "./use-live";

/** The facts that the two answers fill in. */
const FACTS: Record<PipelineKey, [number, number]> = {
  find: [0, 1],
  job: [0, 2],
  meet: [1, 2],
  map: [1, 0],
};

/** Two short questions, for when there is nothing we can read. */
export function LiveQuestions({ live }: { live: Live }) {
  const { pipeline, kind, run } = live;
  const { noSite, blocked } = STATES[pipeline];
  const id = useId();
  const picker = useRef<HTMLInputElement>(null);
  const [first, setFirst] = useState(
    fitsExample(pipeline, run.text) ? noSite.firstValue : run.text,
  );
  const [second, setSecond] = useState("");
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
    const [one, two] = FACTS[pipeline];
    const answer = second.trim();
    const facts: Run["facts"] = {
      ...run.facts,
      [one]: first.trim(),
      [two]: pipeline === "map" ? `Health tech, ${answer.toLowerCase()}` : answer,
    };
    const why = pipeline === "meet" ? Math.max(0, noSite.choices.indexOf(answer)) : run.why;
    live.goOn({ facts, why, told: true }, 0);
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
        <h2>{kind === "nosite" ? noSite.title : "Tell us instead"}</h2>
        <label htmlFor={`${id}1`}>{noSite.first}</label>
        <input
          id={`${id}1`}
          className={`in ${tried && !first.trim() ? "er" : ""}`}
          aria-describedby={`${id}3`}
          aria-invalid={tried && !first.trim()}
          value={first}
          onChange={(event) => setFirst(event.target.value)}
        />
        <small className="hp" id={`${id}3`}>
          {tried && !first.trim() ? "Write a few words here" : noSite.firstFrom}
        </small>
        <label htmlFor={`${id}2`}>{noSite.second}</label>
        <input
          id={`${id}2`}
          className={`in ${tried && !second.trim() ? "er" : ""}`}
          aria-describedby={`${id}4`}
          aria-invalid={tried && !second.trim()}
          placeholder={noSite.secondHint}
          value={second}
          onChange={(event) => setSecond(event.target.value)}
        />
        {tried && !second.trim() ? (
          <small className="hp" id={`${id}4`} role="alert">
            Pick one below or write your own
          </small>
        ) : null}
        <div className="cks">
          {noSite.choices.map((choice) => {
            const on = second === choice;
            return (
              <button
                key={choice}
                type="button"
                className={`ck ${on ? "on" : ""}`}
                aria-pressed={on}
                onClick={() => setSecond(on ? "" : choice)}
              >
                <Icon name={on ? "check" : "plus"} size={14} />
                {choice}
              </button>
            );
          })}
        </div>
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
