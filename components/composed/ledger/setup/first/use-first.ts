"use client";

import { useCallback, useEffect, useState } from "react";

import { INFO } from "@/lib/ledger/data";
import { sessionStore } from "@/lib/ledger/session";
import { deliver, openLetter, saveOpenLetter } from "@/lib/ledger/setup-deliver";
import type { Delivery } from "@/lib/ledger/setup-deliver";
import { finishRun, nextRow } from "@/lib/ledger/setup-finish";
import { rowDraft } from "@/lib/ledger/setup-letters";
import {
  beginRun,
  END,
  hasRun,
  patchLetter,
  patchRun,
  progressAt,
  resultRows,
  runs,
} from "@/lib/ledger/setup-run";
import type { Letter } from "@/lib/ledger/setup-run";
import { messageOf } from "@/lib/ledger/setup-send";
import { patchSetup, setupStore, signature } from "@/lib/ledger/setup-store";
import type { PipelineKey } from "@/lib/ledger/types";
import { openPanel } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import { workStore } from "@/lib/ledger/work";

import { useOnline } from "../use-online";
import { useSetupNav } from "../use-setup-nav";

export type FirstStatus = "waiting" | "sent" | "later";

/** The message on the page and everything a person can do with it. */
export function useFirst(pipeline: PipelineKey, state: string) {
  const run = useStore(runs.of(pipeline));
  const setup = useStore(setupStore);
  const { email } = useStore(sessionStore);
  const work = useStore(workStore(pipeline));
  const online = useOnline();
  const { go, settle: replace, goHome } = useSetupNav(pipeline);
  const [editing, setEditing] = useState(state === "edit");
  const [active, setActive] = useState("");

  const rows = resultRows(pipeline, run);
  const forcedEmpty = state === "nodraft";
  const bare = forcedEmpty ? rows.find((row) => !rowDraft(pipeline, row)) : undefined;
  const known = signature(pipeline, email, setup.name);
  const name = state === "noname" && !setup.name ? "" : known;
  const open = openLetter(pipeline, run, name, bare);
  const { row, id } = open;
  const nothing = (forcedEmpty && !open.letter.reason) || !open.draft;
  const saved = messageOf(work, id)?.status;
  const status: FirstStatus =
    state === "sent" || state === "later"
      ? state
      : saved === "sent"
        ? "sent"
        : saved === "scheduled"
          ? "later"
          : "waiting";

  const settle = useCallback(() => {
    if (state) replace("first");
  }, [state, replace]);

  useEffect(() => {
    const store = runs.of(pipeline);
    const now = Date.now();
    const current = store.get();
    if (!hasRun(current)) {
      const file = pipeline === "job" ? "Resume.pdf" : "";
      const example = { text: INFO[pipeline].example, file, gate: "" as const };
      store.set({ ...beginRun(current, example, now), base: END });
      patchSetup({ current: pipeline });
    } else if (progressAt(current, now) < END || resultRows(pipeline, current).length === 0) {
      if (!state) return replace("live");
      store.set({ ...current, halt: null, base: END, startedAt: now });
    }
    finishRun(pipeline, now);
  }, [pipeline, state, replace]);

  const patch = (part: Partial<Letter>) => {
    const undo = patchLetter(pipeline, row, part);
    saveOpenLetter(pipeline);
    return () => {
      undo();
      saveOpenLetter(pipeline);
    };
  };
  const openAt = (next: number) => {
    patchRun(pipeline, { at: next });
    setEditing(false);
    setActive("");
    settle();
    window.scrollTo({ top: 0 });
    document.querySelector("main")?.scrollTo({ top: 0 });
    saveOpenLetter(pipeline);
  };
  const next = nextRow(pipeline, run, row);
  const send = (how: Delivery) => {
    setEditing(false);
    if (!setup.mail) return openPanel("connect", how);
    deliver(pipeline, how);
    settle();
  };

  return {
    ...open,
    pipeline,
    run,
    setup,
    state,
    online,
    nothing,
    status,
    name,
    rows,
    place: Math.max(0, rows.indexOf(row)) + 1,
    editing,
    setEditing: (on: boolean) => {
      setEditing(on);
      if (!on) settle();
    },
    active: active || open.text?.lines.find((entry) => entry.proofId)?.proofId || "",
    setActive,
    noMail: state === "nomail" || !open.draft?.email,
    failed: state === "sendfail",
    patch,
    openAt,
    next,
    send,
    settle,
    goHome,
    toResults: () => go("live"),
    startOther: (other: PipelineKey) => {
      patchSetup({ alsoAsked: null, text: INFO[other].example, picked: other, file: null });
      go("say", "second");
    },
  };
}
export type First = ReturnType<typeof useFirst>;
