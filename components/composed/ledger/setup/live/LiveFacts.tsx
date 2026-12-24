"use client";

import { useState } from "react";

import { INFO } from "@/lib/ledger/data";
import { fitsExample } from "@/lib/ledger/setup-guess";
import { factValue } from "@/lib/ledger/setup-run";
import { HALTED, sourceOf } from "@/lib/ledger/setup-view";
import type { PipelineKey } from "@/lib/ledger/types";

import { Bone } from "../../ui/Bone";
import { IconButton } from "../../ui/IconButton";

import { FactForm } from "./FactForm";
import type { Live } from "./use-live";

const TOLD: Record<PipelineKey, number> = { find: 1, job: 2, meet: 2, map: 1 };

/** What we know. Every fact can be changed while the work goes on. */
export function LiveFacts({ live, startEditing }: { live: Live; startEditing: boolean }) {
  const { pipeline, run, kind, at } = live;
  const [editing, setEditing] = useState<number | null>(startEditing ? 1 : null);
  const waiting = kind === "blocked" || kind === "nosite";
  const title =
    pipeline === "map"
      ? "What you asked"
      : pipeline === "find" && fitsExample(pipeline, run.text)
        ? "What we know about Fernlight"
        : "What we know so far";
  const save = (index: number, value: string) => {
    setEditing(null);
    const next = value.trim();
    if (next && next !== factValue(pipeline, run, index))
      live.patch({ facts: { ...run.facts, [index]: next } });
  };
  return (
    <section className="bxs fcs">
      <h2>{title}</h2>
      <dl className="fc">
        {INFO[pipeline].facts.map(({ label, at: from }, index) => {
          const value = factValue(pipeline, run, index);
          const mine = run.facts[index] !== undefined;
          const known = mine || (waiting ? index < TOLD[pipeline] : at >= from);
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
          const origin = waiting && !mine ? "You told us" : sourceOf(pipeline, run, index);
          return (
            <div key={label} className={origin.startsWith("Our guess") ? "gs" : ""}>
              <dt>{label}</dt>
              <dd>
                {value}
                <small>{origin}</small>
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
