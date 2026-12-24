"use client";

import type { Call } from "@/lib/ledger/work-prep";

import { AskMenu } from "../ui/AskMenu";
import { Icon } from "../ui/Icon";
import { Section } from "../ui/Section";

const WORDS = ["", "one thing", "two things", "three things", "four things"];

export function PrepPlan({ call }: { call: Call }) {
  const { say, questions, who } = call.prep;
  return (
    <>
      <Section
        title={`Say these ${WORDS[say.length] ?? "things"}`}
        side={<AskMenu id="prep" about={`Your call with ${who}`} />}
      >
        <ol className="say3">
          {say.map((entry, index) => (
            <li key={entry.title}>
              <i>{index + 1}</i>
              <div>
                <b>{entry.title}</b>
                <small>{entry.why}</small>
              </div>
              <i className="tg">{entry.proofId}</i>
            </li>
          ))}
        </ol>
      </Section>
      {questions.length ? (
        <Section title={`${who.split(" ")[0]} may ask`}>
          <div className="qas">
            {questions.map((entry) => (
              <div key={entry.ask}>
                <p className="qq">{entry.ask}</p>
                <b>{entry.answer}</b>
                <small>
                  <Icon name="link" size={13} />
                  {entry.source}
                </small>
              </div>
            ))}
          </div>
        </Section>
      ) : null}
    </>
  );
}
