"use client";

import { useState } from "react";

import { INFO } from "@/lib/ledger/data";
import { END } from "@/lib/ledger/setup-run";
import { stepsAt } from "@/lib/ledger/setup-steps";
import type { StepLook } from "@/lib/ledger/setup-steps";

import { Icon } from "../../ui/Icon";

import type { Live } from "./use-live";

const CLASS: Record<StepLook, string> = {
  ok: "ok",
  now: "cu",
  slow: "bad",
  stopped: "bad",
  bad: "bad",
};
const ICON: Record<StepLook, string> = {
  ok: "check",
  now: "",
  slow: "clock",
  stopped: "stop",
  bad: "alert",
};

/** What we are doing right now, step by step, and what each step taught us. */
export function LiveLog({ live }: { live: Live }) {
  const { pipeline, kind, at, run, done } = live;
  const [open, setOpen] = useState(false);
  if (kind === "nosite") return null;
  if (done && !open)
    return (
      <section className="bxs lgb dn">
        <button type="button" className="sh" aria-expanded={false} onClick={() => setOpen(true)}>
          <Icon name="check" size={16} />
          <span>
            <b>All {INFO[pipeline].logs.length} steps done</b>
            <small>See what we did and learnt</small>
          </span>
          <Icon name="down" size={15} />
        </button>
      </section>
    );
  const finished = at >= END || kind === "none" || kind === "failed";
  return (
    <section className="bxs lgb">
      <h2>
        {kind === "stopped" ? "Stopped by you" : finished ? "What we did" : "What we are doing"}
      </h2>
      <ol className="lo" aria-live="polite">
        {stepsAt(pipeline, kind, at, END, run).map(({ text, note, look }) => (
          <li key={text} className={CLASS[look]}>
            {look === "now" ? (
              <span className="sn" />
            ) : (
              <Icon
                name={kind === "offline" && look === "stopped" ? "wifi" : ICON[look]}
                size={look === "bad" ? 15 : 14}
              />
            )}
            <div>
              <b>{text}</b>
              {note ? <small>{note}</small> : null}
            </div>
          </li>
        ))}
      </ol>
      {done ? (
        <button type="button" className="lk lgh" onClick={() => setOpen(false)}>
          Hide the steps
        </button>
      ) : null}
    </section>
  );
}
