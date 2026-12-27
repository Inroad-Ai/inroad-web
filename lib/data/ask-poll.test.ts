import { describe, expect, it, vi } from "vitest";

import { pollAsk } from "./ask-poll";

type Answer = { state: "building" | "ready" };

function run(steps: (Answer | Error)[], maxFailures = 4) {
  const waits: number[] = [];
  const answers: Answer["state"][] = [];
  const onFail = vi.fn();
  let i = 0;
  const ask = vi.fn(async () => {
    const step = steps[Math.min(i++, steps.length - 1)];
    if (step instanceof Error) throw step;
    return step;
  });
  const done = pollAsk<Answer>(ask, {
    pending: (a) => a.state === "building",
    onAnswer: (a) => answers.push(a.state),
    onFail,
    signal: new AbortController().signal,
    maxFailures,
    wait: async (ms) => {
      waits.push(ms);
    },
  });
  return { done, ask, waits, answers, onFail };
}

const building: Answer = { state: "building" };
const ready: Answer = { state: "ready" };
const down = new Error("Could not reach Explore.");

describe("pollAsk", () => {
  it("asks again while building and stops when ready", async () => {
    const r = run([building, building, ready]);
    await r.done;
    expect(r.answers).toEqual(["building", "building", "ready"]);
    expect(r.waits).toEqual([4000, 4000]);
    expect(r.onFail).not.toHaveBeenCalled();
  });

  it("keeps polling through a failed ask, waiting longer, then carries on", async () => {
    const r = run([building, down, down, building, ready]);
    await r.done;
    expect(r.answers).toEqual(["building", "building", "ready"]);
    expect(r.waits).toEqual([4000, 8000, 16000, 4000]);
    expect(r.onFail).not.toHaveBeenCalled();
  });

  it("gives up after several failures in a row", async () => {
    const r = run([building, down], 3);
    await r.done;
    expect(r.ask).toHaveBeenCalledTimes(4);
    expect(r.onFail).toHaveBeenCalledOnce();
    expect(r.onFail).toHaveBeenCalledWith("Could not reach Explore.");
  });

  it("caps the wait", async () => {
    const r = run([down], 8);
    await r.done;
    expect(Math.max(...r.waits)).toBe(30000);
  });

  it("gives up at once when the session has ended", async () => {
    const r = run([new Error("Your session expired. Sign in again.")]);
    await r.done;
    expect(r.ask).toHaveBeenCalledTimes(1);
    expect(r.onFail).toHaveBeenCalledOnce();
  });

  it("stops quietly when aborted", async () => {
    const controller = new AbortController();
    const onAnswer = vi.fn();
    const onFail = vi.fn();
    await pollAsk<Answer>(
      async () => {
        controller.abort();
        return building;
      },
      { pending: () => true, onAnswer, onFail, signal: controller.signal, wait: async () => {} },
    );
    expect(onAnswer).not.toHaveBeenCalled();
    expect(onFail).not.toHaveBeenCalled();
  });
});
