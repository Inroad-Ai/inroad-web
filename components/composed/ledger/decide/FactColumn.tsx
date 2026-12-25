"use client";

import { matchAnswer } from "@/lib/ledger/facts-answers";
import { changeFacts } from "@/lib/ledger/facts-link";
import {
  FACT_GROUPS,
  confirmGuess,
  forgetFact,
  knowsStores,
  markWrong,
  rewriteFact,
} from "@/lib/ledger/knows-store";
import type { Fact } from "@/lib/ledger/knows-store";
import { openPanel, showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import { homeStores, saveAnswer } from "@/lib/ledger/work-home";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

import { FactCard } from "./FactCard";

export function FactColumn({ index }: { index: number }) {
  const { pipeline } = usePipeline();
  const knows = useStore(knowsStores.of(pipeline));
  const { answers } = useStore(homeStores.of(pipeline));
  const group = FACT_GROUPS[index];
  if (!group) return null;
  const { key } = group;
  const facts = knows[key];
  const given = key === "told" ? Object.entries(answers) : [];

  const apply = (text: string, change: () => () => void) => {
    const { undo, rules } = changeFacts(pipeline, change);
    showToast(rules ? `${text}. Your rules changed with it` : text, undo);
  };
  const forget = (fact: Fact) => apply("Forgotten", () => forgetFact(pipeline, key, fact));
  const flag = (fact: Fact) =>
    apply(fact.wrong ? "We use it again" : "We do not use it any more", () =>
      markWrong(pipeline, key, fact, !fact.wrong),
    );
  const agree = (fact: Fact) =>
    apply("Thanks. We treat it as a fact", () => confirmGuess(pipeline, fact));
  const forgetAnswer = (question: string) => {
    const undoAnswer = homeStores.change(pipeline, (notes) => ({
      ...notes,
      answers: Object.fromEntries(
        Object.entries(notes.answers).filter(([ask]) => ask !== question),
      ),
    }));
    const undoFacts = matchAnswer(pipeline, question, "");
    showToast("Forgotten", () => {
      undoFacts();
      undoAnswer();
    });
  };

  /** "Wrong" and its way back stand in one place, so a second press never does something else. */
  const wrongButton = (fact: Fact) => (
    <Button
      small
      look={key === "guess" ? "plain" : "quiet"}
      icon={fact.wrong ? "undo" : "x"}
      aria-label={fact.wrong ? `Not wrong: ${fact.text}` : `Wrong: ${fact.text}`}
      onClick={() => flag(fact)}
    >
      {fact.wrong ? "Not wrong" : "Wrong"}
    </Button>
  );
  const forgetButton = (fact: Fact) => (
    <Button small look="quiet" icon="trash" onClick={() => forget(fact)}>
      Forget
    </Button>
  );
  const buttons = (fact: Fact, startEdit: () => void) =>
    key === "guess" ? (
      <>
        <Button small icon="check" onClick={() => agree(fact)}>
          True
        </Button>
        {wrongButton(fact)}
        {fact.wrong ? forgetButton(fact) : null}
      </>
    ) : (
      <>
        <Button small look="quiet" icon="edit" onClick={startEdit}>
          Change
        </Button>
        {key === "read" ? (
          <>
            <Button small look="quiet" icon="link" onClick={() => openPanel("src", fact.from)}>
              See the page
            </Button>
            {wrongButton(fact)}
          </>
        ) : null}
        {key === "told" || fact.wrong ? forgetButton(fact) : null}
      </>
    );

  return (
    <section className={`kn k${index}`}>
      <header>
        <i className="ico">
          <Icon name={group.icon} size={16} />
        </i>
        <div>
          <h2>{group.title}</h2>
          <small>{group.note}</small>
        </div>
      </header>
      {given.map(([question, answer]) => (
        <FactCard
          key={question}
          text={`${question} ${answer}`}
          editable={answer}
          from="Your answer"
          onSave={(text) => showToast("Saved", saveAnswer(pipeline, question, text))}
        >
          {(startEdit) => (
            <>
              <Button small look="quiet" icon="edit" onClick={startEdit}>
                Change
              </Button>
              <Button small look="quiet" icon="trash" onClick={() => forgetAnswer(question)}>
                Forget
              </Button>
            </>
          )}
        </FactCard>
      ))}
      {facts.map((fact) => (
        <FactCard
          key={fact.id}
          text={fact.text}
          from={fact.from}
          wrong={fact.wrong}
          onSave={(text) => apply("Saved", () => rewriteFact(pipeline, key, fact, text))}
        >
          {(startEdit) => buttons(fact, startEdit)}
        </FactCard>
      ))}
      {facts.length + given.length === 0 ? (
        <p className="knc mu">
          {key === "guess" ? "No guesses left. You answered them all." : "Nothing here yet."}
        </p>
      ) : null}
    </section>
  );
}
