"use client";

import { useState } from "react";

import { MORE } from "@/lib/ledger/list-more";
import { checkFinds, searchPool } from "@/lib/ledger/list-pool";
import { orderLine } from "@/lib/ledger/rules-market";
import {
  fromItem,
  lastName,
  missedOnes,
  previewRules,
  thanksToFirstTwo,
} from "@/lib/ledger/rules-preview";
import type { Rules } from "@/lib/ledger/rules-preview";
import { candidatesFor } from "@/lib/ledger/rules-store";
import type { PipelineKey } from "@/lib/ledger/types";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Section } from "../ui/Section";

import { RuleExample } from "./RuleExample";
import { RulePreviewRow } from "./RulePreviewRow";

const TABS = ["Your list", "New ones", "Example"] as const;
const FIRST = 5;
const UNITS: Record<PipelineKey, string> = {
  find: "companies",
  job: "jobs",
  meet: "people",
  map: "parts",
};

interface RulePreviewProps {
  saved: Rules;
  /** The rules on the sliders now. The same as saved when nothing was moved. */
  next: Rules;
  changed: boolean;
}

export function RulePreview({ saved, next, changed }: RulePreviewProps) {
  const { pipeline } = usePipeline();
  const { items } = useWork();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Your list");
  const [all, setAll] = useState(false);

  const wide = MORE[pipeline].groups.flatMap((group) => group.options);
  const own = candidatesFor(pipeline, items);
  const { rows, enters, leaves, stays } = previewRules(own, saved, next);
  const fresh =
    pipeline === "map"
      ? missedOnes(pipeline)
      : [...checkFinds(pipeline, items), ...searchPool(pipeline, wide, "Anywhere", items)]
          .slice(0, 6)
          .map((item) => fromItem(pipeline, item));
  const freshIn = previewRules(fresh, saved, next);
  const freshOut = previewRules(
    fresh,
    { ...next, never: [], values: [1, 1, 1, 1, 1] },
    next,
  ).leaves;
  const first = thanksToFirstTwo(own, next);
  const entering = new Set(enters.map((row) => row.name));
  const sample = own[0];
  const shown = all ? rows : rows.slice(0, FIRST);
  const names = (list: { name: string }[]) => list.map((row) => lastName(row.name)).join(", ");

  return (
    <Section
      title="What changes"
      className="pvw"
      side={
        <div className="vws s" role="group" aria-label="What to look at">
          {TABS.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={tab === name}
              onClick={() => setTab(name)}
            >
              {name}
            </button>
          ))}
        </div>
      }
    >
      <p className="mu">
        {changed
          ? "With your new settings. Nothing is saved yet."
          : tab === "New ones"
            ? "What we would find next with these rules."
            : tab === "Example"
              ? "Move a slider and see what it does to one of them."
              : "Move a slider. The order changes right here."}
      </p>
      {tab === "Your list" ? (
        <>
          <ol className="pvl">
            {shown.map((row, index) => (
              <RulePreviewRow
                key={row.name}
                row={row}
                place={index + 1}
                word={entering.has(row.name) ? "Comes in" : undefined}
              />
            ))}
          </ol>
          {rows.length > FIRST ? (
            <Button small look="quiet" icon={all ? "up" : "down"} onClick={() => setAll(!all)}>
              {all ? "Show the first five" : `Show all ${rows.length}`}
            </Button>
          ) : null}
        </>
      ) : null}
      {tab === "New ones" ? (
        <ol className="pvl">
          {[...freshIn.rows, ...freshOut].map((row, index) => (
            <RulePreviewRow
              key={row.name}
              row={row}
              place={index + 1}
              word={row.inList ? "Comes in" : "Stays out"}
            />
          ))}
        </ol>
      ) : null}
      {tab === "Example" && sample ? <RuleExample sample={sample} rules={next} /> : null}
      {tab === "Your list" ? (
        <div className="pvf" aria-live="polite">
          {enters.length ? (
            <span>
              <Icon name="plus" size={15} />
              Comes in: {names(enters)}
            </span>
          ) : null}
          {leaves.length ? (
            <span>
              <Icon name="minus" size={15} />
              Leaves: {names(leaves)}
              {pipeline === "map" ? ". The companies there stay on your list" : ""}
            </span>
          ) : null}
          {stays.length ? (
            <span>
              <Icon name="info" size={15} />
              Still on your list, because you already wrote to them: {names(stays)}
            </span>
          ) : null}
          {enters.length + leaves.length + (changed ? stays.length : 0) === 0 ? (
            <span>
              <Icon name="info" size={15} />
              {changed
                ? "Nobody comes in and nobody leaves. Only the order can change"
                : pipeline === "map"
                  ? orderLine(saved.values)
                  : first.count
                    ? `${first.count} of ${first.all} ${UNITS[pipeline]} get in because of the first two`
                    : "The other rules alone bring in all of them"}
            </span>
          ) : null}
        </div>
      ) : null}
    </Section>
  );
}
