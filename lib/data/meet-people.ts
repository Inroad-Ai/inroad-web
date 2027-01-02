"use client";

import { useEffect, useRef, useState } from "react";

import {
  ApiError,
  createGoalRow,
  enrichPerson,
  postPersonOutcome,
  updatePersonStage,
} from "@/lib/api-client/client";
import {
  AS_WIDE_AS_IT_GETS,
  cancelMeeting,
  fetchChoosing,
  fetchIntroduction,
  fetchLatestMeetPeopleSearch,
  fetchMeetConnections,
  fetchMeetGoalPeople,
  prepareMeeting,
  saveChoosing,
  saveIntroduction,
  saveMeetGoal,
  saveMeeting,
  saveMeetingOutcome,
  startMeetPeopleSearch,
  stopMeetPeopleSearch,
  streamMeetPeopleSearch,
  summarizeMeeting,
  writeIntroduction,
  writeReply,
  type Choosing,
  type Connections,
  type Introduction,
  type IntroLength,
  type Weights,
  type MeetingOutcome,
  type MeetingTime,
  type MeetGoalPeople,
  type MeetPeopleRun,
  type MeetPerson,
} from "@/lib/api-client/meet-people";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { stoppingRun } from "@/lib/work/stopped";

import {
  isRunning,
  newestRun,
  startErrorMessage,
  type MeetIntent,
  type StreamedRun,
} from "./meet-people-view";
import type { Reloadable } from "./types";
import { invalidate, useLive } from "./use-live";

const POLL_MS = 2500;
/** Lost polls in a row a running search survives before it shows an error. */
const MAX_LOST_POLLS = 4;

const key = (goalId: string) => `meet-people:${goalId}`;
export const peopleKey = (goalId: string) => `meet-people:${goalId}:people`;

/** The goal's newest people search, followed until it ends. Null data means
 * none was started yet. */
export function useMeetPeopleSearch(goalId: string | undefined): Reloadable<MeetPeopleRun | null> {
  const running = useRef<MeetPeopleRun | null>(null);
  const lost = useRef(0);

  const live = useLive<MeetPeopleRun | null>(
    async (token, signal) => {
      try {
        const run = await fetchLatestMeetPeopleSearch(goalId as string, token, signal);
        // A search that just ended changes the goal's lists too.
        if (running.current && !isRunning(run)) invalidate(peopleKey(goalId as string));
        running.current = isRunning(run) ? run : null;
        lost.current = 0;
        return run;
      } catch (caught) {
        if (
          caught instanceof ApiError &&
          caught.status === 404 &&
          caught.code !== "goal_not_found"
        ) {
          return null;
        }
        // A short network problem must not look like a search that failed.
        lost.current += 1;
        if (running.current && lost.current <= MAX_LOST_POLLS) return { ...running.current };
        throw caught;
      }
    },
    key(goalId ?? ""),
    Boolean(goalId),
    // Not shared: the loader follows its own component's running search.
    { kept: true },
  );

  const run = live.status === "ready" ? live.data : null;
  const { reload } = live;
  const runningId = run && isRunning(run) ? run.run_id : null;
  const [streamed, setStreamed] = useState<StreamedRun | null>(null);
  const [following, setFollowing] = useState(false);
  const lastRead = useRef(run);
  useEffect(() => {
    lastRead.current = run;
  }, [run]);

  // One stream for each running search. When it ends or fails, the reads below go on.
  useEffect(() => {
    if (!goalId || !runningId) return;
    const controller = new AbortController();
    void (async () => {
      try {
        const token = await requireAccessToken();
        await streamMeetPeopleSearch(
          goalId,
          runningId,
          token,
          (next) => {
            if (controller.signal.aborted) return;
            setFollowing(true);
            setStreamed({ run: next, over: lastRead.current });
          },
          controller.signal,
        );
      } catch {
        // Not shown: the search is still read every few seconds without the stream.
      }
      if (controller.signal.aborted) return;
      setFollowing(false);
      reload();
    })();
    return () => {
      controller.abort();
      setFollowing(false);
    };
  }, [goalId, runningId, reload]);

  useEffect(() => {
    if (!isRunning(run) || following) return;
    const timer = setTimeout(reload, POLL_MS);
    return () => clearTimeout(timer);
  }, [run, following, reload]);

  return live.status === "ready" ? { ...live, data: newestRun(live.data, streamed) } : live;
}

/** Every person the goal's searches found: the newest search, earlier ones,
 * and the people the user already acts on. `kept: false` waits for a fresh read, for a page
 * with a form on it. */
export function useMeetGoalPeople(
  goalId: string | undefined,
  { kept = true }: { kept?: boolean } = {},
): Reloadable<MeetGoalPeople> {
  return useLive<MeetGoalPeople>(
    (token, signal) => fetchMeetGoalPeople(goalId as string, token, signal),
    peopleKey(goalId ?? ""),
    Boolean(goalId),
    { shared: true, kept },
  );
}

/** An industry and a missing place are read in the background, moments after a list is first
 * opened. */
const DESCRIBE_MS = 6_000;
const DESCRIBE_READS = 4;

/** Reads the list again a few times while someone on it has not been described yet. */
export function useDescribed(goalId: string, people: MeetPerson[]): void {
  const reads = useRef(0);
  const waiting = people.some((person) => !person.described_at);
  useEffect(() => {
    if (!waiting || reads.current >= DESCRIBE_READS) return;
    const timer = setTimeout(() => {
      reads.current += 1;
      invalidate(peopleKey(goalId));
    }, DESCRIBE_MS);
    return () => clearTimeout(timer);
  }, [goalId, waiting, people]);
}

export async function startMeetSearch(goalId: string): Promise<void> {
  await startMeetPeopleSearch(goalId, await requireAccessToken());
  invalidate(key(goalId));
  invalidate("goals");
}

/** The search as wide as it gets: the API's own words. */
export class SearchAsWideAsItGets extends Error {}

/** Goes on past the rounds the last search used. */
export async function findMore(goalId: string): Promise<void> {
  try {
    await startMeetPeopleSearch(goalId, await requireAccessToken(), { findMore: true });
  } catch (caught) {
    if (caught instanceof ApiError && caught.code === AS_WIDE_AS_IT_GETS) {
      throw new SearchAsWideAsItGets(caught.message);
    }
    throw caught;
  }
  invalidate(key(goalId));
  invalidate("goals");
}

const MAX_TITLE = 120;
const goalTitle = (who: string): string => `Meet ${who.trim()}`.slice(0, MAX_TITLE);

/** Saves the changed goal, then searches again with it. */
export async function searchAgainWith(goalId: string, intent: MeetIntent): Promise<void> {
  const token = await requireAccessToken();
  await saveMeetGoal(goalId, goalTitle(intent.who), { ...intent }, token);
  await startMeetPeopleSearch(goalId, token);
  invalidate(key(goalId));
  invalidate("goals");
}

/** Starts a separate goal for a different kind of person and returns its id.
 * The API starts its first search; if it could not, the goal's page does. The
 * old goal and its people are untouched. */
export async function startNewMeetGoal(intent: MeetIntent): Promise<string> {
  const token = await requireAccessToken();
  const created = await createGoalRow("meet_people", goalTitle(intent.who), token, { ...intent });
  invalidate("goals");
  return created.id;
}

export async function stopSearch(goalId: string, runId: string, keep: boolean): Promise<void> {
  const token = await requireAccessToken();
  await stoppingRun(runId, () => stopMeetPeopleSearch(goalId, runId, keep, token));
  invalidate(key(goalId));
}

/** The search that runs for this goal now, or null. */
export async function runningMeetSearch(goalId: string): Promise<MeetPeopleRun | null> {
  try {
    const run = await fetchLatestMeetPeopleSearch(goalId, await requireAccessToken());
    return isRunning(run) ? run : null;
  } catch (caught) {
    if (caught instanceof ApiError && caught.status === 404) return null;
    throw caught;
  }
}

const STOP_CHECK_MS = 1500;
const STOP_GIVE_UP_MS = 90_000;

/** Stops the running search, waits for it to end, then searches again with the
 * new words. The goal is only changed once the old search is over. */
export async function stopThenSearch(
  goalId: string,
  runId: string,
  keep: boolean,
  intent: MeetIntent,
): Promise<void> {
  await stopSearch(goalId, runId, keep);
  const since = Date.now();
  while (isRunning(await fetchLatestMeetPeopleSearch(goalId, await requireAccessToken()))) {
    if (Date.now() - since > STOP_GIVE_UP_MS) {
      throw new Error("The search is slow to stop. Try again in a moment.");
    }
    await new Promise((resolve) => setTimeout(resolve, STOP_CHECK_MS));
  }
  invalidate(peopleKey(goalId));
  await searchAgainWith(goalId, intent);
}

/** What to tell the person when an action failed: the rate limit in hours,
 * anything else in the API's own words. */
export function actionError(caught: unknown): string {
  if (caught instanceof ApiError) return startErrorMessage(caught.message, caught.status);
  return caught instanceof Error ? caught.message : "Something went wrong.";
}

const firstSearchStarted = new Set<string>();

/** A goal that was never searched gets its first search on its first visit,
 * so people are waiting. Once per goal per visit: a failure is shown, not
 * retried in a loop. */
export function useFirstSearch(
  goalId: string | undefined,
  neverSearched: boolean,
): { starting: boolean; error: string | null } {
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!goalId || !neverSearched || firstSearchStarted.has(goalId)) return;
    firstSearchStarted.add(goalId);
    setStarting(true);
    startMeetSearch(goalId)
      .catch((caught: unknown) => setError(actionError(caught)))
      .finally(() => setStarting(false));
  }, [goalId, neverSearched]);
  return { starting, error };
}

/** Asks the user's own connected email finder for the person's address. False
 * when nothing connected had one; the people lists reload either way. */
export async function lookUpEmail(goalId: string, personId: string): Promise<boolean> {
  const row = await enrichPerson(personId, await requireAccessToken());
  invalidate(peopleKey(goalId));
  invalidate("people");
  return Boolean(row.email);
}

/** Marks a person as not relevant, or brings them back. */
export async function setNotRelevant(
  goalId: string,
  personId: string,
  notRelevant: boolean,
): Promise<void> {
  await postPersonOutcome(
    personId,
    notRelevant ? "wrong_person" : null,
    await requireAccessToken(),
  );
  invalidate(peopleKey(goalId));
}

/** Records that the person was contacted. */
export async function setContacted(goalId: string, personId: string): Promise<void> {
  await updatePersonStage(personId, "contacted", await requireAccessToken());
  invalidate(peopleKey(goalId));
}

/** Marks every person as contacted, reloading the list once at the end. */
export async function bulkSetContacted(goalId: string, personIds: string[]): Promise<void> {
  if (personIds.length === 0) return;
  const token = await requireAccessToken();
  await Promise.all(personIds.map((id) => updatePersonStage(id, "contacted", token)));
  invalidate(peopleKey(goalId));
}

/** Marks every person as not relevant, or brings them back, reloading the list once. */
export async function bulkSetNotRelevant(
  goalId: string,
  personIds: string[],
  notRelevant: boolean,
): Promise<void> {
  if (personIds.length === 0) return;
  const token = await requireAccessToken();
  const reason = notRelevant ? "wrong_person" : null;
  await Promise.all(personIds.map((id) => postPersonOutcome(id, reason, token)));
  invalidate(peopleKey(goalId));
}

/** Reloads the goal's people after something about one of them changed. */
export function reloadPeople(goalId: string): void {
  invalidate(peopleKey(goalId));
}

export async function bookCall(goalId: string, personId: string, time: MeetingTime): Promise<void> {
  await saveMeeting(goalId, personId, time, await requireAccessToken());
  reloadPeople(goalId);
}

export async function cancelCall(goalId: string, personId: string): Promise<void> {
  await cancelMeeting(goalId, personId, await requireAccessToken());
  reloadPeople(goalId);
}

export async function markAnswered(goalId: string, personId: string): Promise<void> {
  await updatePersonStage(personId, "replied", await requireAccessToken());
  reloadPeople(goalId);
  invalidate("threads");
}

export async function prepareCall(goalId: string, personId: string): Promise<void> {
  await prepareMeeting(goalId, personId, await requireAccessToken());
  reloadPeople(goalId);
}

export async function saveCallOutcome(
  goalId: string,
  personId: string,
  outcome: MeetingOutcome,
): Promise<void> {
  await saveMeetingOutcome(goalId, personId, outcome, await requireAccessToken());
  reloadPeople(goalId);
}

export async function suggestPromises(goalId: string, personId: string, notes: string) {
  return summarizeMeeting(goalId, personId, notes, await requireAccessToken());
}

export async function replyTo(
  goalId: string,
  personId: string,
  theirMessage: string,
  wish: string,
): Promise<string> {
  return writeReply(goalId, personId, theirMessage, wish, await requireAccessToken());
}

export function useMeetConnections(goalId: string): Reloadable<Connections> {
  return useLive(
    (token, signal) => fetchMeetConnections(goalId, token, signal),
    `meet-people:${goalId}:connections`,
    true,
    { shared: true, kept: true },
  );
}

export function useIntroduction(goalId: string): Reloadable<Introduction> {
  return useLive(
    (token, signal) => fetchIntroduction(goalId, token, signal),
    `meet-people:${goalId}:introduction`,
  );
}

export async function writeMyIntroduction(goalId: string, replace: boolean): Promise<void> {
  await writeIntroduction(goalId, replace, await requireAccessToken());
  invalidate(`meet-people:${goalId}:introduction`);
}

export async function saveMyIntroduction(
  goalId: string,
  texts: Partial<Record<IntroLength, string>>,
): Promise<void> {
  await saveIntroduction(goalId, texts, await requireAccessToken());
  invalidate(`meet-people:${goalId}:introduction`);
}

export function useChoosing(goalId: string): Reloadable<Choosing> {
  return useLive(
    (token, signal) => fetchChoosing(goalId, token, signal),
    `meet-people:${goalId}:choosing`,
  );
}

export async function saveMyChoosing(
  goalId: string,
  changes: { weights?: Weights; leave_out_titles?: string[] },
): Promise<void> {
  await saveChoosing(goalId, changes, await requireAccessToken());
  invalidate(`meet-people:${goalId}:choosing`);
  reloadPeople(goalId);
}
