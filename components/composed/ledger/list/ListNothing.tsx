"use client";

import { passesFilters, takeAway } from "@/lib/ledger/list-filter";
import { ALL, listRows, matchesWord } from "@/lib/ledger/list-rows";
import { listViews } from "@/lib/ledger/list-view";
import type { ListView } from "@/lib/ledger/list-view";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

const COUNT = ["", "this filter", "both filters", "all three filters", "all four filters"];

interface ListNothingProps {
  word: string;
  onWord: (word: string) => void;
}

/** No row passes. Shows what comes back when one filter goes. */
export function ListNothing({ word, onWord }: ListNothingProps) {
  const { pipeline, data } = usePipeline();
  const { items } = useWork();
  const list = useStore(listViews.of(pipeline));
  const all = data.views.at(-1)?.name ?? ALL;
  const change = (next: Partial<ListView>) =>
    listViews.change(pipeline, (view) => ({ ...view, ...next }));
  const inView = listRows(pipeline, items, { view: list.view, sort: "", off: {}, word: "" });
  const found = items.filter((item) => matchesWord(item, word.trim()));

  const options = [
    ...(word.trim()
      ? [
          {
            id: "word",
            label: `Has “${word.trim()}”`,
            back: inView.filter((item) => passesFilters(pipeline, item, list.off)).length,
            run: () => onWord(""),
          },
        ]
      : []),
    ...(list.view === all
      ? []
      : [
          {
            id: "view",
            label: `Only “${list.view}”`,
            back: found.filter((item) => passesFilters(pipeline, item, list.off)).length,
            run: () => change({ view: all }),
          },
        ]),
    ...takeAway(
      pipeline,
      inView.filter((item) => found.includes(item)),
      list.off,
    ).map((option) => ({
      ...option,
      run: () => {
        const { [option.id]: _, ...off } = list.off;
        change({ off });
      },
    })),
  ];

  return (
    <div className="nr">
      <Icon name="filter" size={22} />
      <h2 className="big">Nothing passes {COUNT[options.length] ?? "these filters"}</h2>
      <p className="ld">Take one away and see how many come back.</p>
      <div className="opt">
        {options.map((option) => (
          <button key={option.id} type="button" onClick={option.run}>
            <b>
              <Icon name="x" size={14} /> {option.label}
            </b>
            <span>{option.back ? `brings back ${option.back}` : "not enough alone"}</span>
          </button>
        ))}
      </div>
      <Button
        onClick={() => {
          change({ off: {}, view: all });
          onWord("");
        }}
      >
        Take all filters away
      </Button>
    </div>
  );
}
