"use client";

/** The founder's reminders and notifications. */

import { apiClient, authHeaders, unwrap } from "@/lib/api-client/client";
import type { components } from "@/lib/api-client/schema";
import { requireAccessToken } from "@/lib/auth-native/browser";

import { invalidate, useLive } from "./use-live";

type Schemas = components["schemas"];

export type Reminder = Schemas["FounderReminderOut"];
export type ReminderIn = Schemas["FounderReminderIn"];
export type ReminderChange = Schemas["FounderReminderChange"];
export type Notices = Schemas["FounderNotices"];
export type Notice = Schemas["FounderNotice"];
export type NoticeGroup = Notices["muted"][number];

const REMINDERS = "founder-reminders";
const NOTICES = "founder-notices";
const UNREACHABLE = "Could not reach Introlee. Check your connection and try again.";
const ONE = "/api/goals/{goal_id}/founder/reminders/{reminder_id}";

export function useReminders(goalId: string) {
  return useLive<Reminder[]>(
    async (token, signal) =>
      unwrap(
        await apiClient.GET("/api/goals/{goal_id}/founder/reminders", {
          params: { path: { goal_id: goalId } },
          headers: authHeaders(token),
          signal,
        }),
        UNREACHABLE,
      ),
    `${REMINDERS}:${goalId}`,
  );
}

export function useNotices(goalId: string) {
  return useLive<Notices>(
    async (token, signal) =>
      unwrap(
        await apiClient.GET("/api/goals/{goal_id}/founder/notifications", {
          params: { path: { goal_id: goalId } },
          headers: authHeaders(token),
          signal,
        }),
        UNREACHABLE,
      ),
    `${NOTICES}:${goalId}`,
  );
}

async function write<T>(work: (token: string) => Promise<T>): Promise<T> {
  try {
    return await work(await requireAccessToken());
  } finally {
    // Also after a failure: part of the write may have gone through.
    invalidate(REMINDERS);
    invalidate(NOTICES);
  }
}

export const addReminders = (goalId: string, bodies: ReminderIn[]) =>
  write(async (token) => {
    for (const body of bodies) {
      unwrap(
        await apiClient.POST("/api/goals/{goal_id}/founder/reminders", {
          params: { path: { goal_id: goalId } },
          headers: authHeaders(token),
          body,
        }),
        UNREACHABLE,
      );
    }
  });

export const changeReminder = (goalId: string, id: string, body: ReminderChange) =>
  write(async (token) =>
    unwrap(
      await apiClient.PATCH(ONE, {
        params: { path: { goal_id: goalId, reminder_id: id } },
        headers: authHeaders(token),
        body,
      }),
      UNREACHABLE,
    ),
  );

export const removeReminder = (goalId: string, id: string) =>
  write(async (token) => {
    const result = await apiClient.DELETE(ONE, {
      params: { path: { goal_id: goalId, reminder_id: id } },
      headers: authHeaders(token),
    });
    if (result.error) unwrap(result, UNREACHABLE);
  });

export const markNoticesRead = (goalId: string) =>
  write(async (token) =>
    unwrap(
      await apiClient.POST("/api/goals/{goal_id}/founder/notifications/read", {
        params: { path: { goal_id: goalId } },
        headers: authHeaders(token),
      }),
      UNREACHABLE,
    ),
  );

/** Only what is given changes. */
export const saveNoticeSettings = (goalId: string, change: Schemas["FounderNoticeSettingsIn"]) =>
  write(async (token) =>
    unwrap(
      await apiClient.PUT("/api/goals/{goal_id}/founder/notifications/settings", {
        params: { path: { goal_id: goalId } },
        headers: authHeaders(token),
        body: change,
      }),
      UNREACHABLE,
    ),
  );
