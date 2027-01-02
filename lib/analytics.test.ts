import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { login, setGoalState, signup, verifyEmail } from "@/lib/api-client/client";

import { analyticsBody, analyticsEnvironment, capture } from "./analytics";

const USER = "11111111-1111-4111-8111-111111111111";
const TOKEN = `h.${btoa(JSON.stringify({ sub: USER }))}.s`;
const POSTHOG = "https://us.i.posthog.com/i/v0/e/";

const sent = vi.fn<(body: Record<string, unknown>) => void>();
let apiReply: () => Response;

beforeEach(() => {
  sent.mockReset();
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", "phc_test");
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_HOST", "");
  vi.stubGlobal("window", { location: { hostname: "www.introlee.com" } });
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => undefined });
  vi.stubGlobal("fetch", async (input: Request | string, init?: RequestInit) => {
    if (input !== POSTHOG) return apiReply();
    sent(JSON.parse(String(init?.body)) as Record<string, unknown>);
    return new Response("{}");
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const json =
  (body: unknown, status = 200) =>
  () =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    });

describe("analyticsBody", () => {
  it("holds only the account id, the listed labels and fixed facts", () => {
    expect(analyticsBody("goal_created", USER, { journey: "founder" }, "localhost")).toEqual({
      event: "goal_created",
      distinct_id: USER,
      properties: {
        journey: "founder",
        environment: "development",
        $lib: "introlee-web",
        $geoip_disable: true,
        $process_person_profile: true,
      },
    });
  });

  it("refuses a label or a value that is not listed", () => {
    expect(analyticsBody("goal_created", USER, { journey: "Jo at Acme" }, "x")).toBeNull();
    expect(analyticsBody("logged_in", USER, { email: "jo@example.com" }, "x")).toBeNull();
  });

  it("gives an event without a user a new id each time and no person record", () => {
    const first = analyticsBody("account_deleted", null, {}, "x");
    const second = analyticsBody("account_deleted", null, {}, "x");
    expect(first?.distinct_id).not.toBe(second?.distinct_id);
    expect(first?.properties.$process_person_profile).toBe(false);
  });
});

describe("analyticsEnvironment", () => {
  it.each([
    ["www.introlee.com", "production"],
    ["introlee.com", "production"],
    ["introlee-git-staging.vercel.app", "staging"],
    ["introlee.com.example", "staging"],
    ["localhost", "development"],
  ])("%s is %s", (host, expected) => {
    expect(analyticsEnvironment(host)).toBe(expected);
  });
});

describe("capture", () => {
  it("sends nothing without a key", () => {
    vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", "");
    capture("profile_updated", TOKEN, {});
    expect(sent).not.toHaveBeenCalled();
  });

  it("sends nothing on the server or for an unreadable token", () => {
    capture("profile_updated", "broken", {});
    vi.stubGlobal("window", undefined);
    capture("profile_updated", TOKEN, {});
    expect(sent).not.toHaveBeenCalled();
  });

  it("does not throw when the request cannot be made", () => {
    vi.stubGlobal("fetch", () => {
      throw new Error("blocked");
    });
    expect(() => capture("profile_updated", TOKEN, {})).not.toThrow();
  });
});

describe("API calls", () => {
  it("counts a sign-in and a confirmed email for the account", async () => {
    apiReply = json({ access_token: TOKEN, refresh_token: "r", token_type: "bearer" });
    await login("jo@example.com", "secret-password");
    await verifyEmail("one-time-token");
    expect(sent.mock.calls.map(([body]) => [body.event, body.distinct_id])).toEqual([
      ["logged_in", USER],
      ["email_verified", USER],
    ]);
    expect(JSON.stringify(sent.mock.calls)).not.toMatch(/jo@|secret|one-time/);
  });

  it("counts nothing when the API refuses", async () => {
    apiReply = json({ error: { code: "email_taken", message: "Taken" } }, 409);
    await expect(signup("jo@example.com", "secret-password")).rejects.toThrow("Taken");
    expect(sent).not.toHaveBeenCalled();
  });

  it("counts a pipeline's new status", async () => {
    apiReply = json({ id: "g", journey: "explore", status: "paused" });
    await setGoalState("g", "pause", TOKEN);
    expect(sent.mock.calls[0]?.[0]).toMatchObject({
      event: "goal_status_changed",
      properties: { journey: "explore", status: "paused" },
    });
  });
});
