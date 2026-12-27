"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  ApiError,
  createGmailDraft,
  fetchOutreachDrafts,
  getOutreachDraftRun,
  saveOutreachDraft,
  sendOutreachEmail,
  scheduleOutreachEmail,
  cancelScheduledEmail,
  startOutreachDraftRun,
  type JobStep,
  type OutreachDraft,
} from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";

import { dropSend, holdSend } from "@/lib/outreach/held-sends";
import { selectedGoal } from "@/lib/api-client/selected-goal";

import { useHeldSends } from "./held-sends";
import { invalidate } from "./use-live";
import { useGoals } from "@/lib/workspace/goals";

const POLL_MS = 1500;
const GIVE_UP_MS = 3 * 60_000;

export type DraftPhase = "loading" | "idle" | "writing" | "saving" | "sending" | "failed";

/** What went wrong with the last action, so a screen can offer a way on. */
export interface Failure {
  code: string | null;
  /** The address is not checked, and the backend allows sending to it anyway. */
  canSendAnyway: boolean;
}

export interface EmailDraft {
  subject: string;
  body: string;
  sentAt: string | null;
  /** When it is set to go out on its own, if the person scheduled it. */
  scheduledFor: string | null;
  /** Why a scheduled send did not go, or why its time moved. */
  sendError: string | null;
}

/** Plain-language reasons for the refusals the send guard and Gmail can give. */
export function sendErrorText(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.code) {
      case "recipient_do_not_contact":
        return "This person is marked do not contact, so it was not sent.";
      case "contact_window_active":
        return "You wrote to this person recently. Wait for the 30 day window to pass.";
      case "send_cap_reached":
        return "You have reached today's send limit. Try again tomorrow.";
      case "gmail_not_connected":
        return "Connect Gmail in Settings first.";
      case "email_not_trusted":
        return "This address is not checked. It may bounce.";
      case "schedule_time_invalid":
        return "Pick a time at least 2 minutes from now and within 30 days.";
      default:
        return error.message;
    }
  }
  return "Something went wrong. Nothing was sent.";
}

function failureOf(error: unknown): Failure | null {
  if (!(error instanceof ApiError)) return null;
  return { code: error.code, canSendAnyway: error.details?.can_send_anyway === true };
}

function emailOf(rows: OutreachDraft[], sequence: number): EmailDraft | null {
  const row = rows.find((r) => r.channel === "email" && r.sequence_index === sequence);
  return row
    ? {
        subject: row.subject ?? "",
        body: row.body,
        sentAt: row.sent_at ?? null,
        scheduledFor: row.scheduled_for ?? null,
        sendError: row.send_error ?? null,
      }
    : null;
}

/** The Messages list, Review and Home read the same emails; any change reloads them. */
function refreshLists(): void {
  invalidate("threads");
  invalidate("review");
  invalidate("today");
  invalidate("founder-contacts");
}

/** One person's email draft at one sequence position, in the real API. */
export function useEmailDraft(personId: string, sequence = 0) {
  const [phase, setPhase] = useState<DraftPhase>("loading");
  const [draft, setDraft] = useState<EmailDraft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [steps, setSteps] = useState<JobStep[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // The selected goal travels as a request header, set once goals load; a
  // request before that reads the default goal, where this person may not be.
  const { active, goalsLoaded } = useGoals();
  const goalId = goalsLoaded ? (active?.id ?? null) : null;

  const load = useCallback(async () => {
    const token = await requireAccessToken();
    setDraft(emailOf(await fetchOutreachDrafts(personId, token), sequence));
  }, [personId, sequence]);

  useEffect(() => {
    if (!goalId) return;
    let live = true;
    setPhase("loading");
    setError(null);
    load()
      .then(() => live && setPhase("idle"))
      .catch(() => {
        if (live) {
          setError("Could not load the draft.");
          setPhase("failed");
        }
      });
    return () => {
      live = false;
      clearTimeout(timer.current);
    };
  }, [load, goalId]);

  const generate = useCallback(async () => {
    setError(null);
    setSteps([]);
    setPhase("writing");
    const startedAt = Date.now();
    try {
      const token = await requireAccessToken();
      const run = await startOutreachDraftRun(personId, sequence, token);
      const poll = async () => {
        try {
          const result = await getOutreachDraftRun(personId, run.id, token);
          setSteps((result.steps ?? []).map((s) => ({ ...s, detail: s.detail ?? null })));
          if (result.status === "completed") {
            await load();
            refreshLists();
            setPhase("idle");
            return;
          }
          if (result.status === "failed" || Date.now() - startedAt > GIVE_UP_MS) {
            setError(result.error ?? "The draft did not finish. Try again.");
            setPhase("failed");
            return;
          }
        } catch {
          setError("Could not follow the draft.");
          setPhase("failed");
          return;
        }
        timer.current = setTimeout(poll, POLL_MS);
      };
      timer.current = setTimeout(poll, POLL_MS);
    } catch (e) {
      setError(sendErrorText(e));
      setPhase("failed");
    }
  }, [personId, sequence, load]);

  const save = useCallback(
    async (next: { subject: string; body: string }) => {
      setError(null);
      setPhase("saving");
      try {
        const token = await requireAccessToken();
        await saveOutreachDraft(personId, "email", sequence, next, token);
        await load();
        refreshLists();
        setPhase("idle");
        return true;
      } catch (e) {
        setError(sendErrorText(e));
        setPhase("idle");
        return false;
      }
    },
    [personId, sequence, load],
  );

  const toGmailDrafts = useCallback(async () => {
    setError(null);
    try {
      await createGmailDraft(personId, sequence, await requireAccessToken());
      return true;
    } catch (e) {
      setError(sendErrorText(e));
      return false;
    }
  }, [personId, sequence]);

  const key = `send:${personId}:${sequence}`;
  const held = useHeldSends().find((s) => s.key === key);
  const holding = held?.status === "holding" || held?.status === "sending";

  /** Approves a send. It leaves after the time to undo, in the goal it was approved in. */
  const send = useCallback(
    (to: string, allowRisky = false) => {
      setError(null);
      setFailure(null);
      const goal = selectedGoal();
      return holdSend({
        key,
        waiting: `Sending to ${to}`,
        done: `Sent to ${to}.`,
        run: async () => {
          await sendOutreachEmail(
            personId,
            sequence,
            await requireAccessToken(),
            undefined,
            allowRisky,
            goal,
          );
          invalidate("compan");
          invalidate("people");
          refreshLists();
        },
      });
    },
    [key, personId, sequence],
  );

  useEffect(() => {
    if (held?.status === "sent") {
      // The email is out. A failed refresh must not read as a failed send.
      load().catch(() => setError("Sent. Reload the page to see it in your thread."));
    }
    if (held?.status === "failed") {
      setError(sendErrorText(held.error));
      setFailure(failureOf(held.error));
    }
  }, [held?.status, held?.error, load]);

  const schedule = useCallback(
    async (sendAt: Date) => {
      setError(null);
      try {
        await scheduleOutreachEmail(personId, sequence, sendAt, await requireAccessToken());
        await load();
        refreshLists();
        return true;
      } catch (e) {
        setError(sendErrorText(e));
        return false;
      }
    },
    [personId, sequence, load],
  );

  const cancelSchedule = useCallback(async () => {
    setError(null);
    try {
      await cancelScheduledEmail(personId, sequence, await requireAccessToken());
      await load();
      refreshLists();
    } catch (e) {
      setError(sendErrorText(e));
    }
  }, [personId, sequence, load]);

  return {
    phase: holding ? ("sending" as const) : phase,
    holding,
    undo: () => dropSend(key),
    steps,
    draft,
    error,
    failure,
    generate,
    save,
    toGmailDrafts,
    send,
    schedule,
    cancelSchedule,
  };
}
