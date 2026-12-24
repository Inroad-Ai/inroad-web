"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { pendingQuestion } from "@/lib/ledger/chat";
import { INFO } from "@/lib/ledger/data";
import { pageHref } from "@/lib/ledger/routes";
import { sessionStore } from "@/lib/ledger/session";
import { answerSetup, readyQuestions } from "@/lib/ledger/setup-answers";
import type { SetupAnswer } from "@/lib/ledger/setup-answers";
import { openLetter, saveOpenLetter } from "@/lib/ledger/setup-deliver";
import { changeAndSearch, hasRun, patchLetter, runs } from "@/lib/ledger/setup-run";
import { setupStore, signature } from "@/lib/ledger/setup-store";
import { closePanel, showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { SidePanel } from "../../overlays/SidePanel";
import { Button } from "../../ui/Button";
import { SpeakField } from "../SpeakField";

import { useSetupScreen } from "./use-setup-screen";

interface Turn {
  question: string;
  answer: SetupAnswer;
}

/** Answers questions about the setup screen behind it, and offers the change when there is one. */
export function AskPanel() {
  const router = useRouter();
  const { pipeline, step } = useSetupScreen();
  const run = useStore(runs.of(pipeline));
  const setup = useStore(setupStore);
  const session = useStore(sessionStore);
  const [text, setText] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const started = session.started.includes(pipeline);

  const ask = (question: string) => {
    if (!question.trim()) return;
    const name = signature(pipeline, session.email, setup.name);
    const about = hasRun(run) ? run : { ...run, text: setup.text };
    const open = openLetter(pipeline, about, name);
    const answer = answerSetup(question, { pipeline, step, run: about, open });
    if (answer.unknown) pendingQuestion.set({ question: question.trim(), about: "" });
    setTurns([...turns, { question: question.trim(), answer }]);
    setText("");
  };
  const take = (offer: NonNullable<SetupAnswer["offer"]>) => {
    closePanel();
    if (offer.run) {
      showToast("Changed. We look again", changeAndSearch(pipeline, offer.run));
    } else if (offer.letter) {
      const { row } = openLetter(pipeline, run, "");
      const undo = patchLetter(pipeline, row, offer.letter);
      saveOpenLetter(pipeline);
      showToast(`Changed the ${INFO[pipeline].draftWord}`, () => {
        undo();
        saveOpenLetter(pipeline);
      });
    }
  };

  return (
    <SidePanel
      title="Ask InRoad"
      footer={
        <div className="askf">
          <SpeakField
            autoFocus
            label="Your question"
            placeholder="Ask about this screen"
            value={text}
            onChange={setText}
            onSubmit={ask}
            example={readyQuestions(pipeline, step)[0] ?? ""}
            action={
              <Button look="primary" disabled={!text.trim()} onClick={() => ask(text)}>
                Ask
              </Button>
            }
          />
        </div>
      }
    >
      <p>It can see this screen, so you can say “this one”.</p>
      <div className="cks cl1">
        {readyQuestions(pipeline, step)
          .filter((question) => !turns.some((turn) => turn.question === question))
          .map((question) => (
            <button key={question} type="button" className="ck" onClick={() => ask(question)}>
              {question}
            </button>
          ))}
      </div>
      <div className="aqs" aria-live="polite">
        {turns.map(({ question, answer }, index) => (
          <div className="aq" key={`${index}-${question}`}>
            <b>{question}</b>
            <p>{answer.text}</p>
            {answer.offer ? (
              <Button onClick={() => answer.offer && take(answer.offer)}>
                {answer.offer.label}
              </Button>
            ) : null}
            {answer.unknown && started ? (
              <Button onClick={() => router.push(pageHref(pipeline, "ask"))}>
                Open Ask InRoad
              </Button>
            ) : null}
          </div>
        ))}
      </div>
    </SidePanel>
  );
}
