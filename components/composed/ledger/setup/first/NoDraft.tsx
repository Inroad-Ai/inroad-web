"use client";

import { useId, useState } from "react";
import type { FormEvent } from "react";

import { INFO } from "@/lib/ledger/data";
import { rowFacts } from "@/lib/ledger/setup-letters";
import { patchRun } from "@/lib/ledger/setup-run";

import { Button } from "../../ui/Button";

import type { First } from "./use-first";

/** We found somebody but nothing to build a message on, so we ask for one line. */
export function NoDraft({ first }: { first: First }) {
  const { pipeline, row, next } = first;
  const { draftWord, unitOne } = INFO[pipeline];
  const id = useId();
  const [value, setValue] = useState("");
  const [tried, setTried] = useState(false);
  const write = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (!value.trim()) return;
    patchRun(pipeline, { at: row });
    const { draft } = first;
    first.patch({ reason: value.trim(), ...(draft ? { added: [value.trim()] } : {}) });
    first.settle();
  };
  return (
    <>
      <div className="lh">
        <div>
          <h1>Not enough to write a good {draftWord} yet</h1>
          <p className="ld">
            We found {rowFacts(pipeline, row).about}, but nothing they said that connects to you. We
            do not fill the gap with guesses.
          </p>
        </div>
      </div>
      <form className="bxs qf ndr" onSubmit={write} noValidate>
        <h2>One line from you is enough</h2>
        <label htmlFor={id}>Why should they care?</label>
        <input
          id={id}
          className={`in ${tried && !value.trim() ? "er" : ""}`}
          aria-invalid={tried && !value.trim()}
          placeholder="For example: we helped a hotel group with the same problem"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        {tried && !value.trim() ? (
          <small className="hp" role="alert">
            Write one line first
          </small>
        ) : null}
        <div className="rw">
          <Button type="submit" look="primary">
            Write it with this
          </Button>
          {next === null ? (
            <Button onClick={first.toResults}>Back to the results</Button>
          ) : (
            <Button onClick={() => first.openAt(next)}>Show the next {unitOne}</Button>
          )}
        </div>
      </form>
    </>
  );
}
