"use client";

import { useState } from "react";

import { changeWordsAndFacts } from "@/lib/ledger/facts-link";
import { showToast } from "@/lib/ledger/ui-store";
import { learnFrom, rulesFromLessons } from "@/lib/ledger/words-example";
import type { Words } from "@/lib/ledger/words-store";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Section } from "../ui/Section";

/** Reads one text the person wrote and offers what it learnt. Nothing changes before they agree. */
export function WordLearn({ words, thing }: { words: Words; thing: string }) {
  const { pipeline } = usePipeline();
  const one = `${thing === "email" ? "an" : "a"} ${thing}`;
  const [email, setEmail] = useState("");
  const [read, setRead] = useState(false);
  const lessons = read ? learnFrom(email, thing) : [];
  const use = () => {
    const undo = changeWordsAndFacts(
      pipeline,
      { ...rulesFromLessons(lessons), pasted: words.pasted + 1 },
      `Learnt from ${one} you pasted`,
    );
    setEmail("");
    setRead(false);
    showToast("Learnt. See it on the right", undo);
  };
  return (
    <Section title={`Learn from ${one} you wrote`}>
      <label htmlFor="word-email" className="lbl mu">
        Paste one that sounds like you. We keep what we learn, not the {thing}.
      </label>
      <textarea
        id="word-email"
        className="in wta"
        rows={5}
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          setRead(false);
        }}
      />
      {lessons.length ? (
        <ul className="wnt">
          {lessons.map((lesson) => (
            <li key={lesson.id}>
              <Icon name="check" size={15} />
              <span>
                {lesson.text}
                <small>{lesson.proof}</small>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {read && lessons.length === 0 ? (
        <p className="fn" role="status">
          This is too short to learn from. Paste at least two or three sentences.
        </p>
      ) : null}
      <div className="rw">
        {lessons.length ? (
          <>
            <Button look="primary" icon="check" onClick={use}>
              Write like this
            </Button>
            <Button look="quiet" onClick={() => setRead(false)}>
              Cancel
            </Button>
          </>
        ) : (
          <Button disabled={!email.trim()} onClick={() => setRead(true)}>
            Read it
          </Button>
        )}
      </div>
    </Section>
  );
}
