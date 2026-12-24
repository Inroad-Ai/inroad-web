"use client";

import { useRouter } from "next/navigation";

import { HANA_INTRODUCTION } from "@/lib/ledger/own-drafts";
import { messageHref } from "@/lib/ledger/own-links";
import { bestWay, personStep, topicOf, writeTo } from "@/lib/ledger/own-links-map";
import type { LinkPerson } from "@/lib/ledger/own-links-map";
import { addDraft } from "@/lib/ledger/own-work";
import { pageHref } from "@/lib/ledger/routes";
import type { Item } from "@/lib/ledger/types";

import { useWork } from "../shell/use-work";
import { AskMenu } from "../ui/AskMenu";
import { Button } from "../ui/Button";
import { Face } from "../ui/Face";
import { Section } from "../ui/Section";

interface LinksSideProps {
  person: Item;
  items: Item[];
  shown: LinkPerson[];
  topic: string;
  onTopic: (name: string) => void;
}

/** Who this is, the best way to reach them, and what is shared most. */
export function LinksSide({ person, items, shown, topic, onTopic }: LinksSideProps) {
  const router = useRouter();
  const work = useWork();
  const step = personStep(work, person);
  const open = () => {
    if (step.page !== "write") router.push(pageHref("meet", step.page));
    else router.push(messageHref("meet", step.messageId ?? writeTo(person)));
  };
  const askHana = () => {
    addDraft("meet", HANA_INTRODUCTION);
    router.push(messageHref("meet", HANA_INTRODUCTION.id));
  };
  const counts = [...new Set(items.map((item) => item.fit))]
    .map((name) => ({ name, count: items.filter((item) => item.fit === name).length }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);
  return (
    <aside>
      <Section title={person.name}>
        <div className="f1 abt">
          <Face name={person.name} size={44} />
          <p>{person.sub}</p>
        </div>
        <p className="abw">{person.why}.</p>
        <div className="rw">
          <Button look="primary" icon={step.icon} onClick={open}>
            {step.label}
          </Button>
          <AskMenu id="link" label="Ask" about={person.name} />
        </div>
      </Section>
      {person.name === "Mei Tanaka" ? (
        <Section title="Two ways to reach Mei">
          <ol className="way">
            <li className="best">
              <b>Ask Hana to introduce you</b>
              <small>They spoke at the same event in May. Hana offered it on 30 December.</small>
              <Button small look="primary" onClick={askHana}>
                Ask Hana
              </Button>
            </li>
            <li>
              <b>Write yourself</b>
              <small>Mei says: write to me, I read everything.</small>
              <Button small onClick={open}>
                Read my message
              </Button>
            </li>
          </ol>
        </Section>
      ) : (
        <Section title="Best way in">
          <p className="mu">{bestWay(person)}</p>
        </Section>
      )}
      <Section title="Most in common">
        <ul className="ny2 pl0">
          {counts.map((entry) => {
            const onMap = shown.some((place) => place.topic === entry.name);
            const text = `${entry.count} ${entry.count === 1 ? "person" : "people"}`;
            return (
              <li key={entry.name}>
                <div>
                  {onMap ? (
                    <button
                      type="button"
                      className="lkt"
                      aria-pressed={topic === entry.name}
                      onClick={() => onTopic(entry.name)}
                    >
                      {entry.name}
                    </button>
                  ) : (
                    <b>{entry.name}</b>
                  )}
                </div>
                <small>{text}</small>
              </li>
            );
          })}
        </ul>
        {topicOf(person, shown) !== person.fit ? (
          <p className="fn">
            You share {topicOf(person, shown)} with {person.name}.
          </p>
        ) : null}
      </Section>
    </aside>
  );
}
