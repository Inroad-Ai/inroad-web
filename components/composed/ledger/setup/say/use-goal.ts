"use client";

import { useRef, useState } from "react";

import { useRouter } from "next/navigation";

import { pageHref } from "@/lib/ledger/routes";
import { sessionStore } from "@/lib/ledger/session";
import { begin } from "@/lib/ledger/setup-begin";
import { fileProblem, fileSize } from "@/lib/ledger/setup-checks";
import {
  findLink,
  guessPipeline,
  isPaidWork,
  meantSite,
  problemWith,
  twoWishes,
} from "@/lib/ledger/setup-guess";
import { hasRun, runs } from "@/lib/ledger/setup-run";
import { goalSeed } from "@/lib/ledger/setup-seeds";
import type { GoalDraft } from "@/lib/ledger/setup-seeds";
import { knownSites, patchSetup, setupStore } from "@/lib/ledger/setup-store";
import { startsAs, wordsFor } from "@/lib/ledger/setup-words";
import { PIPELINE_KEYS } from "@/lib/ledger/types";
import type { PipelineKey } from "@/lib/ledger/types";
import { openDialog } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import type { SetupPageProps } from "../page-props";
import { stepHref } from "../use-setup-nav";

const ISSUES = ["vague", "both", "badlink", "badfile", "big", "failed", "limit", "other"] as const;
export type Issue = (typeof ISSUES)[number] | "";

/** Everything the box on the first setup screen knows and does. */
export function useGoal({ pipeline: asked, state }: SetupPageProps) {
  const router = useRouter();
  const setup = useStore(setupStore);
  const session = useStore(sessionStore);
  /** What already runs is not offered again when the person starts another one. */
  const running: PipelineKey[] =
    state !== "second" ? [] : session.started.length ? session.started : ["find"];
  const wanted = asked && !running.includes(asked) ? asked : null;
  const typedNew =
    state === "second" &&
    setup.text !== "" &&
    PIPELINE_KEYS.every((key) => runs.of(key).get().text !== setup.text.trim());
  /** The words that raised this question are shown, not the example ones. */
  const real =
    setup.text !== "" && state === problemWith(setup.text, setup.picked, knownSites(session.email));
  const seed = typedNew || real ? null : goalSeed(state, wanted);
  const [touched, setTouched] = useState(false);
  const [issue, setIssue] = useState<Issue>(ISSUES.find((name) => name === state) ?? "");
  const [badFile, setBadFile] = useState({ name: "photo.png", size: "24 MB" });
  /** True once a pipeline was picked, here or before. Only a guess is corrected by typing. */
  const chose = useRef(wanted !== null);

  const kept = wanted && !touched ? wordsFor(setup, wanted) : setup;
  const draft: GoalDraft = touched || !seed ? kept : seed;
  const guess = guessPipeline(draft.text);
  const pipeline = startsAs(draft, wanted);
  const change = (part: Partial<GoalDraft>) => {
    const { text, picked, file } = { ...draft, ...part };
    patchSetup({ text, picked, file, typedAt: Date.now() });
    setTouched(true);
    return { text, picked, file };
  };

  const start = (next: GoalDraft) => {
    const known = sessionStore.get().started.length > 0;
    const picked = next.picked ?? (guessPipeline(next.text) || next.file ? null : wanted);
    const result = begin({ ...next, picked, known }, session.email, Date.now());
    if (result.started) router.push(stepHref("live", result.started));
    else if (result.why !== "empty") setIssue(result.why);
  };

  const submit = (next: GoalDraft = draft) => {
    const goal = change(next);
    const target = startsAs(goal, wanted);
    const run = target ? runs.of(target).get() : null;
    if (target && run && hasRun(run)) {
      const same = run.text === goal.text.trim() && run.file === (goal.file?.name ?? "");
      if (same) router.push(stepHref("live", target));
      else {
        patchSetup({ picked: target });
        openDialog("swap", target);
      }
      return;
    }
    start(goal);
  };

  const setText = (text: string) => {
    const next = guessPipeline(text);
    const drop = !chose.current && next !== null && next !== draft.picked;
    change(drop ? { text, picked: null } : { text });
    if (issue !== "limit") setIssue("");
  };

  const pick = (key: PipelineKey) => {
    chose.current = true;
    const address = new URL(window.location.href);
    address.searchParams.set("pipeline", key);
    window.history.replaceState(null, "", address);
    if (issue === "both") {
      const wishes = twoWishes(draft.text) ?? [];
      const mine = wishes.find((wish) => wish.pipeline === key);
      const other = wishes.find((wish) => wish.pipeline !== key);
      patchSetup({ alsoAsked: other?.pipeline ?? null });
      setIssue("");
      submit({ ...draft, text: mine?.words ?? draft.text, picked: key });
      return;
    }
    const next = change({ picked: key });
    if (issue === "vague") {
      setIssue("");
      submit(next);
    }
  };

  const addFile = (file: File) => {
    const problem = fileProblem(file);
    setBadFile({ name: file.name, size: fileSize(file.size) });
    setIssue(problem);
    if (!problem) change({ file: { name: file.name, note: fileSize(file.size) } });
  };

  const paidWork = issue === "" && draft.picked === null && isPaidWork(draft.text);
  return {
    setup,
    session,
    draft,
    guess,
    pipeline,
    running,
    /** The other question came up while typing, so the lines above the box stay as they are. */
    typing: paidWork,
    issue: paidWork ? ("other" as const) : issue,
    badFile,
    meant: meantSite(findLink(draft.text), knownSites(session.email)),
    change,
    setIssue,
    setText,
    pick,
    submit,
    addFile,
    openResults: () => router.push(stepHref("live", setup.current ?? pipeline ?? "find")),
    show: (next: string) => router.push(stepHref("say", asked, next)),
    openHome: (key: PipelineKey) => router.push(pageHref(key, "home")),
  };
}

export type Goal = ReturnType<typeof useGoal>;
