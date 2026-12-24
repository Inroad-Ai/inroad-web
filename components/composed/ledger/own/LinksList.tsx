"use client";

import { topicOf } from "@/lib/ledger/own-links-map";
import type { LinkPerson } from "@/lib/ledger/own-links-map";
import type { Item } from "@/lib/ledger/types";

import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { Face } from "../ui/Face";
import { Section } from "../ui/Section";

interface LinksListProps {
  items: Item[];
  shown: LinkPerson[];
  topic: string;
  picked: string;
  onPick: (name: string) => void;
  onAll: () => void;
  onPicture: () => void;
}

/** The same connections, as rows to read. */
export function LinksList(props: LinksListProps) {
  const { items, shown, topic, picked, onPick, onAll, onPicture } = props;
  return (
    <Section
      title={topic ? `${topic}: ${items.length}` : `${items.length} people`}
      side={
        <>
          {topic ? (
            <Button small look="quiet" onClick={onAll}>
              Show all
            </Button>
          ) : null}
          <Button small icon="flow" onClick={onPicture}>
            Show the picture
          </Button>
        </>
      }
    >
      <ul className="lkl">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className={item.name === picked ? "on" : ""}
              aria-pressed={item.name === picked}
              onClick={() => onPick(item.name)}
            >
              <Face name={item.name} size={32} />
              <span>
                <b>{item.name}</b>
                <small>{item.why}</small>
              </span>
              <Chip tone={item.name === picked ? "bl" : "no"}>{topicOf(item, shown)}</Chip>
            </button>
          </li>
        ))}
      </ul>
    </Section>
  );
}
