"use client";

import { isNewAccount } from "@/lib/ledger/account";
import { DATA } from "@/lib/ledger/data";
import type { Item, PipelineKey } from "@/lib/ledger/types";
import { openPanel } from "@/lib/ledger/ui-store";

import { usePipeline } from "../shell/PipelineContext";
import { useRunText } from "../shell/use-run-text";
import { useWork } from "../shell/use-work";
import { Chip } from "../ui/Chip";
import { ItemMark } from "../ui/ItemMark";
import { fitTone } from "../list/tones";

const SHOWN: Record<PipelineKey, number[]> = {
  find: [15, 16, 5],
  job: [4, 1, 0],
  meet: [10, 11, 1],
  map: [12, 1, 0],
};
const SOON = 4;

const firstOnes = (pipeline: PipelineKey, items: Item[]) =>
  pipeline === "job" ? [...items].sort((a, b) => (a.daysLeft ?? 99) - (b.daysLeft ?? 99)) : items;

/** What arrived last. Anything a new check brought in comes first. */
export function NewSince() {
  const { pipeline } = usePipeline();
  const work = useWork();
  const runText = useRunText();
  const shipped = DATA[pipeline].items.length;
  const fresh = work.items.filter((item) => item.index >= shipped);
  const usual = SHOWN[pipeline].flatMap(
    (index) => work.items.find((item) => item.index === index) ?? [],
  );
  const all = isNewAccount(work) ? firstOnes(pipeline, work.items) : [...fresh, ...usual];
  const list = all.slice(0, 3);
  if (!list.length)
    return <p className="mu nyn">{runText("Nothing new yet. We look again tomorrow at 08:00.")}</p>;
  return (
    <ul className="ny2 sm">
      {list.map((item) => (
        <li key={item.id}>
          <button type="button" onClick={() => openPanel("item", String(item.index))}>
            <ItemMark name={item.name} size={28} />
            <div>
              <b>{item.name}</b>
              <small>{pipeline === "job" ? item.sub : item.why}</small>
            </div>
            <Side pipeline={pipeline} item={item} />
          </button>
        </li>
      ))}
    </ul>
  );
}

function Side({ pipeline, item }: { pipeline: PipelineKey; item: Item }) {
  if (pipeline === "job") {
    const days = item.daysLeft ?? 0;
    return <span className={days < SOON ? "dl0 am" : "dl0"}>{days} days</span>;
  }
  if (pipeline === "map") return <small>{item.changedOn}</small>;
  return <Chip tone={fitTone(item.fit)}>{item.fit}</Chip>;
}
