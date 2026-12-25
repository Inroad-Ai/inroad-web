import { nobodyFound } from "@/lib/ledger/draft-plain";
import { itemsWord } from "@/lib/ledger/list-facts";
import { startedLately } from "@/lib/ledger/list-rows";
import type { Item, PipelineKey } from "@/lib/ledger/types";

const WEEK = 7;
const COUNTS: Record<PipelineKey, { words: string; test: (item: Item) => boolean }[]> = {
  find: [
    { words: "strong fit", test: (item) => item.fit === "Strong" },
    { words: "with nobody to write to", test: nobodyFound },
  ],
  job: [
    { words: "fit all they ask", test: (item) => item.fit === "Fits all" },
    { words: "close this week", test: (item) => (item.daysLeft ?? WEEK) < WEEK },
  ],
  meet: [
    { words: "say they are open to talk", test: (item) => item.sure === "Says so" },
    { words: "you can help", test: (item) => item.fit === "You can help" },
  ],
  map: [
    { words: "started in 2025 or later", test: startedLately },
    { words: "you watch", test: (item) => Boolean(item.watching) },
  ],
};

interface ListFooterProps {
  pipeline: PipelineKey;
  rows: Item[];
  total: number;
  updated: string;
}

export function ListFooter({ pipeline, rows, total, updated }: ListFooterProps) {
  return (
    <div className="tfo">
      <span>
        <b>{rows.length}</b> {rows.length < total ? `of ${total} ` : ""}
        {itemsWord(pipeline, rows.length < total ? total : rows.length)}
      </span>
      {COUNTS[pipeline].map(({ words, test }) => (
        <span key={words}>
          <b>{rows.filter(test).length}</b> {words}
        </span>
      ))}
      <span className="gx" />
      <span className="mu">{updated.split(".")[0]}</span>
    </div>
  );
}
