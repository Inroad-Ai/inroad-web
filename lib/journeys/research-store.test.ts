import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { POLL_MS, SETTLE_MS, researchStore } from "./research-store";

const api = vi.hoisted(() => ({ fetchGoalResearch: vi.fn(), runGoalResearch: vi.fn() }));
vi.mock("@/lib/api-client/client", () => ({
  ...api,
  ApiError: class ApiError extends Error {},
}));
vi.mock("@/lib/auth-native/browser", () => ({ requireAccessToken: async () => "token" }));

const finding = (name: string) => ({
  kind: "person",
  name,
  quote: "q",
  url: `https://a.example/${name}`,
  has_email: false,
});
const answer = (status: string, ...names: string[]) => ({
  plan: { status, steps: [] },
  findings: names.map(finding),
  suggestions: [],
});
const says = (...answers: ReturnType<typeof answer>[]) => {
  api.fetchGoalResearch.mockReset();
  answers.forEach((a) => api.fetchGoalResearch.mockResolvedValueOnce(a));
  api.fetchGoalResearch.mockResolvedValue(answers.at(-1));
};
const names = (id: string) =>
  researchStore(id)
    .get()
    .items.map((f) => `${f.name}${f.fresh ? "*" : ""}`);
const tick = (ms = 0) => vi.advanceTimersByTimeAsync(ms);

let goal = 0;
let id = "";
beforeEach(() => {
  vi.useFakeTimers();
  id = `goal-${(goal += 1)}`;
  api.runGoalResearch.mockReset().mockResolvedValue(undefined);
});
afterEach(() => vi.useRealTimers());

describe("researchStore", () => {
  it("shows each result while the run goes on, and stops reading when it ends", async () => {
    says(
      answer("completed", "old"),
      answer("running", "ana", "old"),
      answer("completed", "bo", "ana"),
    );
    const store = researchStore(id);
    store.subscribe(() => undefined);
    await tick();
    expect(names(id)).toEqual(["old"]);

    await store.start(0, "Find founders");
    expect(names(id)).toEqual(["ana*", "old"]);
    expect(store.get().picked).toBe("Find founders");

    await tick(POLL_MS);
    expect(names(id)).toEqual(["bo*", "ana*", "old"]);
    expect(store.get()).toMatchObject({ picked: null, watched: true, starting: false });
    await tick(POLL_MS * 5);
    expect(api.fetchGoalResearch).toHaveBeenCalledTimes(3);
  });

  it("keeps the run and its results when the person goes to another page", async () => {
    says(answer("none"), answer("running", "ana"));
    const store = researchStore(id);
    const leaveHome = store.subscribe(() => undefined);
    await tick();
    await store.start(0, "Find founders");
    leaveHome();
    await tick(SETTLE_MS / 2);
    store.subscribe(() => undefined);
    await tick(SETTLE_MS);
    expect(names(id)).toEqual(["ana*"]);
    expect(store.get().picked).toBe("Find founders");
  });

  it("reads once for two screens, and not at all once both are gone", async () => {
    says(answer("running", "ana"));
    const store = researchStore(id);
    const one = store.subscribe(() => undefined);
    const two = store.subscribe(() => undefined);
    await tick();
    expect(api.fetchGoalResearch).toHaveBeenCalledTimes(1);
    one();
    two();
    await tick(SETTLE_MS);
    const read = api.fetchGoalResearch.mock.calls.length;
    await tick(POLL_MS * 5);
    expect(api.fetchGoalResearch).toHaveBeenCalledTimes(read);
  });

  it("starts one run for two presses, and says when it could not start", async () => {
    says(answer("none"));
    api.runGoalResearch.mockRejectedValue(new Error("offline"));
    const store = researchStore(id);
    store.subscribe(() => undefined);
    await tick();
    await Promise.all([store.start(0, "a"), store.start(0, "a")]);
    expect(api.runGoalResearch).toHaveBeenCalledTimes(1);
    expect(store.get()).toMatchObject({ starting: false, picked: null });
    expect(store.get().startError).toMatch(/could not start/);
  });

  it("waits on when agents does not answer, and keeps what is on screen", async () => {
    says(answer("running", "ana"), answer("unavailable"), answer("completed", "ana"));
    const store = researchStore(id);
    store.subscribe(() => undefined);
    await tick();
    await tick(POLL_MS);
    expect(names(id)).toEqual(["ana"]);
    await tick(POLL_MS);
    expect(store.get().research?.plan.status).toBe("completed");
  });
});
