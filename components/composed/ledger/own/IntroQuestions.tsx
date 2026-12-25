"use client";

import { useState } from "react";

import { FIRST_INTRO_QUESTIONS, INTRO_QUESTIONS } from "@/lib/ledger/own-intro";
import { openPanel, showToast } from "@/lib/ledger/ui-store";

import { useSpeak } from "../ask/use-speak";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Section } from "../ui/Section";

/** Three questions people ask next. Practice shows one at a time and hides the answer. */
export function IntroQuestions({ fresh }: { fresh: boolean }) {
  const questions = fresh ? FIRST_INTRO_QUESTIONS : INTRO_QUESTIONS;
  const [at, setAt] = useState(-1);
  const [open, setOpen] = useState(false);
  const { speak } = useSpeak();
  const question = questions[at];
  const go = (next: number) => {
    setOpen(false);
    setAt(next);
    const text = questions[next]?.ask;
    if (text) speak(text);
  };
  const last = at === questions.length - 1;
  if (question)
    return (
      <Section title={`Question ${at + 1} of ${questions.length}`} className="mt1">
        <div className="qas q1">
          <div>
            <p className="qq">{question.ask}</p>
            {open ? <b>{question.answer}</b> : <small>Answer out loud first. Then look.</small>}
          </div>
        </div>
        <div className="rw">
          <Button onClick={() => setOpen(!open)}>
            {open ? "Hide the answer" : "Show the answer"}
          </Button>
          <Button
            look="primary"
            onClick={() => {
              if (last) showToast("You practised all three");
              go(last ? -1 : at + 1);
            }}
          >
            {last ? "Finish" : "Next question"}
          </Button>
        </div>
      </Section>
    );
  return (
    <Section
      title="What they ask next"
      className="mt1"
      side={
        <Button small icon="mic" onClick={() => go(0)}>
          Practise these three
        </Button>
      }
    >
      <div className="qas q3">
        {questions.map((entry) => (
          <div key={entry.ask}>
            <p className="qq">{entry.ask}</p>
            <b>{entry.answer}</b>
            {entry.source ? (
              <small>
                <button
                  type="button"
                  className="lks"
                  onClick={() => openPanel("src", entry.source)}
                >
                  <Icon name="link" size={13} />
                  {entry.source}
                </button>
              </small>
            ) : null}
          </div>
        ))}
      </div>
    </Section>
  );
}
