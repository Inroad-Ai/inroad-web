"use client";

import { useState } from "react";

import { INFO } from "@/lib/ledger/data";
import { factAt, isExample } from "@/lib/ledger/setup-facts";
import { saidFacts } from "@/lib/ledger/setup-said";
import { HALTED } from "@/lib/ledger/setup-view";

import { Bone } from "../../ui/Bone";
import { IconButton } from "../../ui/IconButton";

import { FactForm } from "./FactForm";
import type { Live } from "./use-live";

/** What we know. Every fact can be changed while the work goes on. */
export function LiveFacts({ live, startEditing }: { live: Live; startEditing: boolean }) {
  const { pipeline, run, kind, at } = live;
  const [editing, setEditing] = useState<number | null>(startEditing ? 1 : null);
  const waiting = kind === "blocked" || kind === "nosite";
  const said = saidFacts(pipeline, run.text);
  const title =
    pipeline === "map"
      ? "What you asked"
      : pipeline === "find" && isExample(pipeline, run)
        ? "What we know about Fernlight"
        : "What we know so far";
  const save = (index: number, value: string) => {
    setEditing(null);
    const next = value.trim();
    if (next && next !== factAt(pipeline, run, index).value)
      live.patch({ facts: { ...run.facts, [index]: next } });
  };
  return (
    <section className="bxs fcs">
      <h2>{title}</h2>
      <dl className="fc">
        {INFO[pipeline].facts.map(({ label, at: from }, index) => {
          const mine = run.facts[index] !== undefined;
          const typed = waiting && !mine ? said[index] : undefined;
          const { value, source } = typed
            ? { value: typed, source: "You told us" }
            : factAt(pipeline, run, index);
          const known = mine || (waiting ? typed !== undefined : at >= from);
          if (!known || (kind === "slow" && index > 1))
            return (
              <div className="wt" key={label}>
                <dt>{label}</dt>
                {HALTED.includes(kind) ? (
                  <dd className="mu">Not known yet</dd>
                ) : (
                  <dd>
                    <Bone width={`${46 + index * 9}%`} />
                  </dd>
                )}
              </div>
            );
          if (editing === index)
            return (
              <FactForm
                key={label}
                label={label}
                value={value}
                onSave={(next) => save(index, next)}
                onCancel={() => setEditing(null)}
              />
            );
          const unsure = /^(Our guess|Example)/.test(source);
          return (
            <div key={label} className={unsure ? "gs" : ""}>
              <dt>{label}</dt>
              <dd>
                {value}
                <small>{source}</small>
              </dd>
              <IconButton
                icon="edit"
                size={15}
                label={`Change ${label}`}
                tip="Change"
                onClick={() => setEditing(index)}
              />
            </div>
          );
        })}
      </dl>
    </section>
  );
}
