"use client";

import { useCallback, useEffect, useState } from "react";

import { connectionStores } from "@/lib/ledger/connections-store";
import { INFO } from "@/lib/ledger/data";
import { sessionStore } from "@/lib/ledger/session";
import { settingsStores } from "@/lib/ledger/settings-store";
import { deliver, openLetter, saveOpenLetter } from "@/lib/ledger/setup-deliver";
import { finishRun, nextRow } from "@/lib/ledger/setup-finish";
import { rowDraft } from "@/lib/ledger/setup-letters";
import { asksOwn } from "@/lib/ledger/setup-own-facts";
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
import { EXAMPLE_FILE } from "@/lib/ledger/setup-seeds";
import { messageOf, SEND_AT } from "@/lib/ledger/setup-send";
import { ownEnd } from "@/lib/ledger/setup-sign";
import { isLeftOut, mayGo, shownStop, triedStore } from "@/lib/ledger/setup-stop";
import { patchSetup, setupStore, signature } from "@/lib/ledger/setup-store";
import type { PipelineKey } from "@/lib/ledger/types";
import { openPanel } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import { workStore } from "@/lib/ledger/work";
import { answerStores } from "@/lib/ledger/work-reply";

import { useOnline } from "../use-online";
import { useSetupNav } from "../use-setup-nav";

export type FirstStatus = "waiting" | "sent" | "later";

/** The message on the page and everything a person can do with it. */
export function useFirst(pipeline: PipelineKey, state: string) {
  const run = useStore(runs.of(pipeline));
  const setup = useStore(setupStore);
  const { email } = useStore(sessionStore);
  const work = useStore(workStore(pipeline));
  const settings = useStore(settingsStores.of(pipeline));
  const connections = useStore(connectionStores.of(pipeline));
  const answers = useStore(answerStores.of(pipeline));
  const tried = useStore(triedStore);
  const online = useOnline();
  const { go, settle: replace, goHome } = useSetupNav(pipeline);
  const [editing, setEditing] = useState(state === "edit");
  const [active, setActive] = useState("");

  const rows = resultRows(pipeline, run);
  const forcedEmpty = state === "nodraft";
  const bare = forcedEmpty ? rows.find((row) => !rowDraft(pipeline, row)) : undefined;
  const known = signature(pipeline, email, setup.name, asksOwn(pipeline, run));
  const name = state === "noname" && !setup.name ? "" : known;
  const open = openLetter(pipeline, run, ownEnd(pipeline, run, name, settings), bare);
  const { row, id } = open;
  const nothing = (forcedEmpty && !open.letter.reason) || !open.draft;
  const message = messageOf(work, id);
  const saved = message?.status;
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
      const file = pipeline === "job" ? EXAMPLE_FILE : "";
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
  const send = (sendAt = "") => {
    setEditing(false);
    saveOpenLetter(pipeline);
    if (!setup.mail && !isLeftOut(pipeline, id)) return openPanel("connect", sendAt);
    deliver(pipeline, sendAt);
    settle();
  };
  const sentByHand = () => {
    deliver(pipeline);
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
    sendAt: message?.sendAt || SEND_AT,
    stop: shownStop({ settings, connections, work, answers }, id, tried),
    mayCopy: () => {
      saveOpenLetter(pipeline);
      return mayGo(pipeline, id);
    },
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
    sentByHand,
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
