import { z } from "zod";

import { matchNever } from "./facts-link";
import { briefSteps, turnBrief } from "./history-brief";
import { knowsStores } from "./knows-store";
import { briefStore, withBriefTask } from "./own-brief";
import { resumeStore } from "./own-resume";
import { perPipeline } from "./per-pipeline";
import { rulesStores } from "./rules-store";
import type { HistoryEntry, PipelineKey } from "./types";
import { changeWork } from "./work";
import type { Work } from "./work";
import { wordsStores } from "./words-store";

const marksSchema = z.object({ undone: z.array(z.string()) });

/** Steps the person took back from the history page. */
export const historyMarks = perPipeline("history", marksSchema, () => ({
  undone: [] as string[],
}));

type Step = (pipeline: PipelineKey, back: boolean, entry: HistoryEntry) => void;

const setNever =
  (name: string): Step =>
  (pipeline, back) => {
    rulesStores.change(pipeline, (state) => {
      const never = state.saved.never.filter((entry) => entry !== name);
      return { ...state, saved: { ...state.saved, never: back ? never : [...never, name] } };
    });
    matchNever(pipeline);
  };

const setMessage =
  (name: (entry: HistoryEntry, work: Work) => string | undefined): Step =>
  (pipeline, back, entry) => {
    changeWork(pipeline, (work) => {
      const id = name(entry, work);
      return {
        ...work,
        messages: work.messages.map((message) => {
          if (message.id !== id || message.status === "sent") return message;
          return back
            ? { ...message, status: "waiting" as const, sendAt: "" }
            : { ...message, status: "scheduled" as const, sendAt: entry.detail };
        }),
      };
    });
  };

/** What taking back each step really changes, in both directions. */
const STEPS: Record<string, { step: Step; done: string }> = {
  "you-changed-a-rule": {
    step: (pipeline, back) => {
      wordsStores.change(pipeline, (words) => ({ ...words, noFriday: !back }));
      knowsStores.change(pipeline, (knows) => ({
        ...knows,
        told: knows.told.map((fact) =>
          fact.text === "No emails on Friday" ? { ...fact, wrong: back } : fact,
        ),
      }));
    },
    done: "Taken back. Emails can go out on Friday",
  },
  "moved-your-user-tests-to-the-top": {
    step: (_, back) => {
      resumeStore.set((resume) => {
        const orders = { ...resume.orders };
        if (back) orders["Juniper Pay"] = resume.lines.map((line) => line.id);
        else delete orders["Juniper Pay"];
        return { ...resume, orders };
      });
    },
    done: "Taken back. The clinic app is on top again",
  },
  "you-said-no-to-unpaid-work": {
    step: setNever("Unpaid work"),
    done: "Taken back. Unpaid work can show up again",
  },
  "you-changed-your-reason": {
    step: (pipeline, back) => {
      knowsStores.change(pipeline, (knows) => ({
        ...knows,
        told: knows.told.map((fact) =>
          fact.id === "told-1"
            ? { ...fact, text: back ? "You look for work" : "You want to learn, not to sell" }
            : fact,
        ),
      }));
    },
    done: "Taken back. Your reason is work again",
  },
  "you-watched-beacon-heart": {
    step: (pipeline, back) => {
      changeWork(pipeline, (work) => ({
        ...work,
        items: work.items.map((item) =>
          item.name === "Beacon Heart" ? { ...item, watching: !back } : item,
        ),
      }));
    },
    done: "Taken back. We stop watching Beacon Heart",
  },
};

const turnBriefStep: Step = (pipeline, back, { id }) => {
  const step = briefSteps.get()[id];
  if (!step) return;
  const [from, to] = back ? [step.after, step.before] : [step.before, step.after];
  briefStore.set((brief) => turnBrief(brief, from, to));
  changeWork(pipeline, (work) => withBriefTask(work, briefStore.get()));
};

const PLANNED = "You planned the message to ";

function stepFor(entry: HistoryEntry) {
  const known = STEPS[entry.id];
  if (known) return known;
  if (briefSteps.get()[entry.id])
    return { step: turnBriefStep, done: "Taken back. Your brief is as it was before that" };
  if (entry.title.startsWith(PLANNED)) {
    const to = entry.title.slice(PLANNED.length);
    return {
      step: setMessage((_, work) => work.messages.find((message) => message.draft.to === to)?.id),
      done: "Taken back. The message waits for you again",
    };
  }
  return undefined;
}

export const canUndo = (entry: HistoryEntry) => stepFor(entry) !== undefined;

/** Takes a step back, or does it again. Returns the words to show. */
export function takeBack(pipeline: PipelineKey, entry: HistoryEntry, back: boolean): string {
  const found = stepFor(entry);
  if (!found) return "";
  found.step(pipeline, back, entry);
  historyMarks.change(pipeline, (marks) => ({
    undone: back ? [...marks.undone, entry.id] : marks.undone.filter((id) => id !== entry.id),
  }));
  return back ? found.done : `Done again: ${entry.title}`;
}
