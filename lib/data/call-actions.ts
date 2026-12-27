"use client";

import {
  changePerson,
  putMeetingPrep,
  type CallPerson,
  type CallPromise,
  type CheckItem,
} from "@/lib/api-client/meet-calls-pending";
import { requireAccessToken } from "@/lib/auth-native/browser";

import { readSummary, outcomeBody, type Summarised } from "./calls";
import { reloadPeople, saveCallOutcome, suggestPromises } from "./meet-people";
import { invalidate } from "./use-live";

export async function savePrep(
  goalId: string,
  personId: string,
  changes: { aim?: string; checklist?: CheckItem[] },
): Promise<void> {
  await putMeetingPrep(goalId, personId, changes, await requireAccessToken());
  reloadPeople(goalId);
}

export async function summarise(
  goalId: string,
  personId: string,
  notes: string,
): Promise<Summarised> {
  return readSummary(await suggestPromises(goalId, personId, notes));
}

/** Changes one saved promise, keeping everything else as saved. */
export async function changePromise(
  goalId: string,
  person: CallPerson,
  at: number,
  change: Partial<CallPromise>,
): Promise<void> {
  const meeting = person.meeting;
  if (!meeting) return;
  await saveCallOutcome(
    goalId,
    person.id,
    outcomeBody({
      notes: meeting.notes ?? "",
      promises: (meeting.promises ?? []).map((p, i) => (i === at ? { ...p, ...change } : p)),
      nextStep: meeting.next_step ?? "",
      quote: meeting.quote,
      remember: meeting.remember,
    }),
  );
}

/** Saves their words or her edited answer, without a model call. */
export async function saveAnswer(
  goalId: string,
  personId: string,
  changes: { their_text?: string; draft?: string },
): Promise<void> {
  await changePerson("PUT", "answer", goalId, personId, await requireAccessToken(), changes);
  reloadPeople(goalId);
  invalidate("threads");
}

export async function removeAnswer(goalId: string, personId: string): Promise<void> {
  await changePerson("DELETE", "answer", goalId, personId, await requireAccessToken());
  reloadPeople(goalId);
}

export async function setNotNow(
  goalId: string,
  personId: string,
  askAgainOn: string | null,
): Promise<void> {
  const body = askAgainOn ? { ask_again_on: askAgainOn } : {};
  await changePerson("PUT", "not-now", goalId, personId, await requireAccessToken(), body);
  reloadPeople(goalId);
}

export async function clearNotNow(goalId: string, personId: string): Promise<void> {
  await changePerson("DELETE", "not-now", goalId, personId, await requireAccessToken());
  reloadPeople(goalId);
}
