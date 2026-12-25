"use client";

import type { FinishedLetter } from "@/lib/ledger/setup-letters";

import { MailEnd } from "../../messages/MailEnd";

import { LetterEditor } from "./LetterEditor";
import { NameField } from "./NameField";
import type { First } from "./use-first";

/** The message itself: read it, press a line to see its proof, or change every word. */
export function LetterBody({ first, text }: { first: First; text: FinishedLetter }) {
  const { active, setActive, name } = first;
  const end = name ? <MailEnd /> : <NameField onSave={first.settle} />;
  if (first.editing) return <LetterEditor first={first} text={text} end={end} />;
  return (
    <div className="mb">
      {text.greeting ? <p>{text.greeting}</p> : null}
      {text.lines.map((entry) =>
        entry.proofId ? (
          <button
            key={entry.text}
            type="button"
            data-ln={entry.proofId}
            className={`lnb ${active === entry.proofId ? "hi" : ""}`}
            aria-pressed={active === entry.proofId}
            onClick={() => setActive(entry.proofId)}
          >
            {entry.text} <i className="tg">{entry.proofId}</i>
          </button>
        ) : (
          <p key={entry.text} className={entry.fresh ? "nw1" : undefined}>
            {entry.text}
          </p>
        ),
      )}
      {end}
    </div>
  );
}
