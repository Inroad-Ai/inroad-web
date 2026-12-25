"use client";

import { useState } from "react";

import { openQuestions } from "@/lib/ledger/first-stores";
import { runs } from "@/lib/ledger/setup-run";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import { homeStores, saveAnswer } from "@/lib/ledger/work-home";

import { SayButton } from "../daily/SayButton";
import { usePipeline } from "../shell/PipelineContext";
import { useFirstDay } from "../shell/use-first-day";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

/** Choices such as "Add the link" ask for words before anything is saved. */
const NEEDS_WORDS = /^(Add|Tell us|Name) /;

type Question = { ask: string; why: string; choices: string[] };

export function ThreeAnswers() {
  const { pipeline, extras } = usePipeline();
  const run = useStore(runs.of(pipeline));
  const { fresh } = useFirstDay();
  const questions = fresh ? openQuestions(pipeline, run, extras.questions) : extras.questions;
  return (
    <>
      <h2 className="h2 xh">{questions.length === 3 ? "Three" : "Two"} answers would help most</h2>
      <div className="x3">
        {questions.map((question) => (
          <Answer key={question.ask} question={question} />
        ))}
      </div>
    </>
  );
}

function Answer({ question }: { question: Question }) {
  const { pipeline } = usePipeline();
  const answer = useStore(homeStores.of(pipeline)).answers[question.ask];
  const [said, setSaid] = useState("");
  const [changing, setChanging] = useState(false);
  const [typing, setTyping] = useState(false);
  const save = (text: string) => {
    setSaid("");
    setChanging(false);
    setTyping(false);
    showToast("Saved. We use it from the next search on", saveAnswer(pipeline, question.ask, text));
  };
  return (
    <section className="bxs">
      <h3 className="ask3">{question.ask}</h3>
      {answer && !changing ? (
        <>
          <p>
            <Icon name="check" size={15} /> {answer}
          </p>
          <div className="rw">
            <Button small look="quiet" onClick={() => setChanging(true)}>
              Change it
            </Button>
          </div>
        </>
      ) : (
        <>
          <p>{question.why}</p>
          <div className="rw">
            {said || typing ? (
              <>
                <input
                  className="in"
                  type="text"
                  aria-label={question.ask}
                  autoFocus
                  value={said}
                  onChange={(event) => setSaid(event.target.value)}
                />
                <Button
                  small
                  look="primary"
                  disabled={!said.trim()}
                  onClick={() => save(said.trim())}
                >
                  Save it
                </Button>
              </>
            ) : (
              question.choices.map((choice) => (
                <Button
                  key={choice}
                  small
                  onClick={() => (NEEDS_WORDS.test(choice) ? setTyping(true) : save(choice))}
                >
                  {choice}
                </Button>
              ))
            )}
            <SayButton sample={question.choices[0] ?? ""} onText={setSaid} />
          </div>
        </>
      )}
    </section>
  );
}
