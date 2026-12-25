"use client";

import { isNewAccount } from "@/lib/ledger/account";
import { detailOf } from "@/lib/ledger/list-detail";
import { leaveOut, setWatching } from "@/lib/ledger/list-actions";
import { nobodyFound } from "@/lib/ledger/draft-plain";
import type { Item } from "@/lib/ledger/types";
import { closePanel, showToast } from "@/lib/ledger/ui-store";

import type { LayerProps } from "../overlays/OverlayHost";
import { SidePanel } from "../overlays/SidePanel";
import { usePipeline } from "../shell/PipelineContext";
import { useShownTime } from "../shell/use-shown-time";
import { useWork } from "../shell/use-work";
import { AskMenu } from "../ui/AskMenu";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { Face } from "../ui/Face";
import { Icon } from "../ui/Icon";
import { ItemMark } from "../ui/ItemMark";

import { CheckMarks } from "./CheckMarks";
import { NobodyNotice } from "./NobodyNotice";
import { fitTone } from "./tones";
import { useItemStep } from "./use-item-step";

const WHY = {
  find: "Why now",
  job: "Why it fits you",
  meet: "Why you two",
  map: "Why it matters",
};

export function ItemPanel({ arg }: LayerProps) {
  const { info } = usePipeline();
  const item = useWork().items.find((entry) => String(entry.index) === arg);
  if (item) return <ItemDetail item={item} />;
  return (
    <SidePanel title="Not on your list" footer={<Button onClick={closePanel}>Close</Button>}>
      <p className="mu">This one left your list of {info.unit}. History shows when and why.</p>
    </SidePanel>
  );
}

function ItemDetail({ item }: { item: Item }) {
  const { pipeline } = usePipeline();
  const fresh = isNewAccount(useWork());
  const shown = useShownTime();
  const detail = detailOf(pipeline, item, fresh);
  const step = useItemStep(item);
  const isMap = pipeline === "map";

  const remove = () => {
    closePanel();
    if (isMap) {
      const undo = setWatching(pipeline, [item], !item.watching);
      return showToast(
        item.watching ? `We stop watching ${item.name}` : `We tell you when ${item.name} changes`,
        undo,
      );
    }
    showToast(`${item.name} is off your list. You find it in History`, leaveOut(pipeline, [item]));
  };
  const watch = item.watching ? "Stop watching" : "Watch it";

  return (
    <SidePanel
      title={item.name}
      footer={
        <>
          <Button look="primary" icon={step.icon} onClick={step.run}>
            {step.label}
          </Button>
          <AskMenu id="item" about={item.name} />
          <Button look="quiet" onClick={remove}>
            {isMap ? watch : pipeline === "job" ? "Not for me" : "Leave out"}
          </Button>
        </>
      }
    >
      <div className="ith">
        <ItemMark name={item.name} size={44} />
        <div>
          <b>{item.role ?? item.name}</b>
          <small>{detail.line}</small>
        </div>
      </div>
      <div className="why">
        <small>{WHY[pipeline]}</small>
        <p>{detail.why}</p>
        {pipeline === "find" ? (
          <div className="f1 whf">
            <Chip tone={fitTone(item.fit)}>{item.fit}</Chip>
            <CheckMarks item={item} />
          </div>
        ) : null}
      </div>
      {detail.quotes.length ? <h3>What they said</h3> : null}
      {detail.quotes.map((quote) => (
        <div key={quote.id} className="qt">
          <i className="tg">{quote.id}</i>
          <div>
            <p>“{quote.text}”</p>
            <small>
              <Icon name="link" size={12} />
              {quote.source}
            </small>
          </div>
        </div>
      ))}
      <h3>Facts</h3>
      <dl className="fc pl">
        {detail.facts.map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>
              {fact.value}
              {fact.source ? <small>{fact.source}</small> : null}
            </dd>
          </div>
        ))}
      </dl>
      {detail.people.length ? (
        <>
          <h3>People</h3>
          <ul className="ny2 pl0">
            {detail.people.map((person) => (
              <li key={person.name}>
                <Face name={person.name} size={30} />
                <div>
                  <b>{person.name}</b>
                  <small>{person.role}</small>
                </div>
                <Chip>{person.state}</Chip>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {(pipeline === "find" || pipeline === "job") && nobodyFound(item) ? (
        <NobodyNotice item={item} />
      ) : null}
      <h3>What happened</h3>
      <ol className="stp2">
        {detail.activity.map((entry) => (
          <li key={entry.text}>
            <i />
            <b>{entry.text}</b>
            <small>{shown(entry.time)}</small>
          </li>
        ))}
      </ol>
    </SidePanel>
  );
}
