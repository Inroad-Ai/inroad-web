"use client";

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
import { IconButton } from "../ui/IconButton";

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

  const forget = (fact: Fact) => showToast("Forgotten", forgetFact(pipeline, key, fact));
  const flag = (fact: Fact) =>
    showToast(
      fact.wrong ? "We use it again" : "We do not use it any more",
      markWrong(pipeline, key, fact, !fact.wrong),
    );
  const agree = (fact: Fact) =>
    showToast("Thanks. We treat it as a fact", confirmGuess(pipeline, fact));
  const forgetAnswer = (question: string) =>
    showToast(
      "Forgotten",
      homeStores.change(pipeline, (notes) => ({
        ...notes,
        answers: Object.fromEntries(
          Object.entries(notes.answers).filter(([ask]) => ask !== question),
        ),
      })),
    );

  const buttons = (fact: Fact, startEdit: () => void) => {
    if (fact.wrong)
      return (
        <>
          <Button small icon="undo" onClick={() => flag(fact)}>
            It is right
          </Button>
          <Button small look="quiet" icon="trash" onClick={() => forget(fact)}>
            Forget
          </Button>
        </>
      );
    if (key === "guess")
      return (
        <>
          <Button small icon="check" onClick={() => agree(fact)}>
            True
          </Button>
          <Button small icon="x" onClick={() => flag(fact)}>
            Wrong
          </Button>
        </>
      );
    return (
      <>
        <Button small look="quiet" icon="edit" onClick={startEdit}>
          Change
        </Button>
        {key === "told" ? (
          <Button small look="quiet" icon="trash" onClick={() => forget(fact)}>
            Forget
          </Button>
        ) : (
          <>
            <Button small look="quiet" icon="link" onClick={() => openPanel("src", fact.from)}>
              See the page
            </Button>
            <IconButton
              icon="alert"
              label={`This is wrong: ${fact.text}`}
              tip="This is wrong"
              onClick={() => flag(fact)}
            />
          </>
        )}
      </>
    );
  };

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
          onSave={(text) => showToast("Saved", rewriteFact(pipeline, key, fact, text))}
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
