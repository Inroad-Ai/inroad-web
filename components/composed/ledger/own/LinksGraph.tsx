"use client";

import { LINK_TOPICS } from "@/lib/ledger/own-links-map";
import type { LinkPerson } from "@/lib/ledger/own-links-map";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Face } from "../ui/Face";

interface LinksGraphProps {
  people: LinkPerson[];
  more: number;
  picked: string;
  topic: string;
  onPick: (name: string) => void;
  onTopic: (name: string) => void;
  onList: () => void;
}

const at = (x: number, y: number) => ({ left: `${x}%`, top: `${y}%` });

/** The person in the middle, what is shared around them, and people on the outside. */
export function LinksGraph(props: LinksGraphProps) {
  const { people, more, picked, topic, onPick, onTopic, onList } = props;
  const { info } = usePipeline();
  const chosen = people.find((person) => person.name === picked);
  const viaHana = picked === "Mei Tanaka" && people.some((person) => person.name === "Hana Yousaf");
  const used = LINK_TOPICS.filter((entry) => people.some((person) => person.topic === entry.name));
  const spot = (name: string) =>
    LINK_TOPICS.find((entry) => entry.name === name) ?? { x: 50, y: 48 };
  const line = (person: LinkPerson) => {
    const from = spot(person.topic);
    return `M${from.x} ${from.y}Q${(from.x + person.x) / 2} ${from.y} ${person.x} ${person.y}`;
  };
  const move = (event: React.KeyboardEvent<HTMLElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const nodes = [...event.currentTarget.querySelectorAll<HTMLElement>(".pnn")];
    const now = nodes.findIndex((node) => node === document.activeElement);
    const next = nodes[(now + step + nodes.length) % nodes.length];
    next?.focus();
    next?.click();
  };
  return (
    <section
      className={`bxs gph ${topic ? "one" : ""}`}
      aria-label="How you are connected"
      onKeyDown={move}
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {used.map((entry) => (
          <path key={entry.name} d={`M50 48L${entry.x} ${entry.y}`} />
        ))}
        {people.map((person) => (
          <path key={person.name} className={person.name === picked ? "on" : ""} d={line(person)} />
        ))}
        {viaHana ? (
          <>
            <path className="on ds" d="M12 68C16 104 60 104 74 87" />
            <path className="on" d="M50 48L34 61" />
            <path className="on" d="M34 61Q20 61 12 68" />
          </>
        ) : null}
        {chosen ? (
          <path className="on" d={`M50 48L${spot(chosen.topic).x} ${spot(chosen.topic).y}`} />
        ) : null}
      </svg>
      <span className="you0" style={at(50, 48)}>
        <Face name={info.person} size={54} />
        <b>You</b>
      </span>
      {used.map((entry) => (
        <button
          key={entry.name}
          type="button"
          className={`tn ${entry.name === (topic || chosen?.topic) ? "on" : ""}`}
          style={at(entry.x, entry.y)}
          aria-pressed={topic === entry.name}
          data-tip={topic === entry.name ? "Show everybody again" : "Show only these people"}
          onClick={() => onTopic(entry.name)}
        >
          {entry.name}
        </button>
      ))}
      {people.map((person) => (
        <button
          key={person.name}
          type="button"
          className={`pnn ${person.name === picked ? "on" : ""} ${
            topic && person.topic !== topic ? "dim" : ""
          }`}
          style={at(person.x, person.y)}
          aria-pressed={person.name === picked}
          onClick={() => onPick(person.name)}
        >
          <Face name={person.name} size={person.name === picked ? 44 : 36} />
          <b>{person.name}</b>
        </button>
      ))}
      {viaHana ? (
        <span className="brd" style={at(37, 97)}>
          Spoke at the same event
        </span>
      ) : null}
      <Button small icon="list" className="gpl" onClick={onList}>
        <span className="wdo">{more ? `Show as a list, ${more} more` : "Show as a list"}</span>
        <span className="onp">List</span>
      </Button>
    </section>
  );
}
