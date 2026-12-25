"use client";

import { useState } from "react";

import { placePeople, topicOf } from "@/lib/ledger/own-links-map";

import { ExampleNote } from "../shell/ExampleNote";
import { useWork } from "../shell/use-work";
import type { LedgerPageProps } from "../states/page-props";

import { AddPerson } from "./AddPerson";
import { LinksGraph } from "./LinksGraph";
import { LinksList } from "./LinksList";
import { LinksSide } from "./LinksSide";
import { OwnPage } from "./OwnPage";

/** What ties the person to everybody on their list, as a picture or as a list. */
export function LinksPage({ state }: LedgerPageProps) {
  const { items } = useWork();
  const [picked, setPicked] = useState("Mei Tanaka");
  const [topic, setTopic] = useState("");
  const [asList, setAsList] = useState(false);
  const { shown, more } = placePeople(items);
  const person = items.find((item) => item.name === picked) ?? items[0];
  const pickTopic = (name: string) => {
    const next = topic === name ? "" : name;
    setTopic(next);
    const first = shown.find((entry) => entry.topic === next);
    if (first) setPicked(first.name);
  };
  return (
    <OwnPage
      page="links"
      title="How you are connected"
      icon="flow"
      tip="Lines are real: a shared event, city, school or problem"
      state={state}
      isEmpty={!person}
      actions={<AddPerson onAdded={setPicked} />}
    >
      <ExampleNote title="These links are an example">
        This preview does not look for real people yet, so nothing here is about you.
      </ExampleNote>
      {person ? (
        <div className="lkg">
          {asList ? (
            <LinksList
              items={topic ? items.filter((item) => topicOf(item, shown) === topic) : items}
              shown={shown}
              topic={topic}
              picked={person.name}
              onPick={setPicked}
              onAll={() => setTopic("")}
              onPicture={() => setAsList(false)}
            />
          ) : (
            <LinksGraph
              people={shown}
              more={more.length}
              picked={person.name}
              topic={topic}
              onPick={setPicked}
              onTopic={pickTopic}
              onList={() => setAsList(true)}
            />
          )}
          <LinksSide
            person={person}
            items={items}
            shown={shown}
            onTopic={pickTopic}
            topic={topic}
          />
        </div>
      ) : null}
    </OwnPage>
  );
}
