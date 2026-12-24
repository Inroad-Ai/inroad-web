"use client";

import { LEVELS, inList, lastName, scoreOf } from "@/lib/ledger/rules-preview";
import type { Candidate, Rules } from "@/lib/ledger/rules-preview";

import { usePipeline } from "../shell/PipelineContext";
import { ItemMark } from "../ui/ItemMark";

/** One example taken apart: how much of each rule it has, and how much that counts now. */
export function RuleExample({ sample, rules }: { sample: Candidate; rules: Rules }) {
  const { data } = usePipeline();
  const score = scoreOf(sample.marks, rules.values);
  return (
    <>
      <div className="exh">
        <ItemMark name={lastName(sample.name)} size={28} />
        <b>{lastName(sample.name)}</b>
        <span>{inList(sample, rules) ? "gets in" : "stays out"}</span>
      </div>
      <div className="skb sm wl">
        {data.rules.sliders.map((slider, index) => {
          const value = rules.values[index] ?? 1;
          const mark = sample.marks[index] ?? 1;
          return (
            <div key={slider.name}>
              <span>{slider.name}</span>
              <i>
                <em
                  className={value <= 1 ? "gy" : value >= 4 ? "" : "lt"}
                  style={{ width: `${(mark / 5) * 100}%` }}
                />
              </i>
              <b>{LEVELS[value - 1]}</b>
            </div>
          );
        })}
      </div>
      <p className="mu">
        The bar shows how much of this we found. The word shows how much you care about it.
        Together: {score.toFixed(1)} of 5.
      </p>
    </>
  );
}
