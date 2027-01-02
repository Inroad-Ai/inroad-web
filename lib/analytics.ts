/** Product analytics: small events about what people do, sent to PostHog.
 *
 * Off unless NEXT_PUBLIC_POSTHOG_KEY is set. Only the events and labels listed here can be
 * sent, so names, emails and text have nothing to travel in. PostHog's own library is not used:
 * it adds page addresses, and ours can hold email verification and password reset tokens. */

import { tokenSubject } from "@/lib/auth-native/token-subject";
import { LEGAL } from "@/lib/legal";

const JOURNEYS = ["job_seeker", "founder", "explore", "meet_people", "general"];
const METHODS = ["password", "google"];

const LABELS = {
  signed_up: { method: METHODS },
  email_verified: { method: METHODS },
  logged_in: { method: METHODS },
  account_deleted: {},
  onboarding_started: {},
  onboarding_completed: { journey: JOURNEYS },
  profile_updated: {},
  resume_uploaded: {},
  goal_created: { journey: JOURNEYS },
  goal_status_changed: { journey: JOURNEYS, status: ["active", "paused", "done"] },
} satisfies Record<string, Record<string, string[]>>;

export type AnalyticsEvent = keyof typeof LABELS;
type Labels<E extends AnalyticsEvent> = Record<keyof (typeof LABELS)[E], string>;

const DEFAULT_HOST = "https://us.i.posthog.com";

export function analyticsEnvironment(hostname: string): "production" | "staging" | "development" {
  if (hostname === LEGAL.domain || hostname === `www.${LEGAL.domain}`) return "production";
  return hostname === "localhost" || hostname === "127.0.0.1" ? "development" : "staging";
}

/** What is sent for one event, or null when a label holds a value that is not listed.
 * Without a user the event gets a random id and PostHog keeps no record of a person. */
export function analyticsBody(
  event: AnalyticsEvent,
  userId: string | null,
  labels: Record<string, string>,
  hostname: string,
) {
  const allowed: Record<string, string[]> = LABELS[event];
  for (const [name, value] of Object.entries(labels)) {
    if (!allowed[name]?.includes(value)) return null;
  }
  return {
    event,
    distinct_id: userId ?? crypto.randomUUID(),
    properties: {
      ...labels,
      environment: analyticsEnvironment(hostname),
      $lib: "introlee-web",
      $geoip_disable: true,
      $process_person_profile: userId !== null,
    },
  };
}

/** Call it after the change is saved. It returns at once and never throws.
 * Pass a null token only when the person is not known or has just deleted their account. */
export function capture<E extends AnalyticsEvent>(
  event: E,
  accessToken: string | null,
  labels: Labels<E>,
): void {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();
  if (!key || typeof window === "undefined") return;
  try {
    const userId = accessToken === null ? null : tokenSubject(accessToken);
    if (accessToken !== null && !userId) return;
    const body = analyticsBody(event, userId, labels, window.location.hostname);
    if (!body) return;
    const host = (process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() || DEFAULT_HOST).replace(/\/$/, "");
    // keepalive: the page often changes right after one of these actions.
    void fetch(`${host}/i/v0/e/`, {
      method: "POST",
      body: JSON.stringify({ api_key: key, ...body }),
      keepalive: true,
      credentials: "omit",
      referrerPolicy: "no-referrer",
    }).catch(() => undefined);
  } catch {
    // Losing an event must never break the action it describes.
  }
}
