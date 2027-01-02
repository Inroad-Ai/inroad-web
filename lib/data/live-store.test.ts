import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  changeCount,
  forget,
  forgetEverything,
  forgetGoal,
  forgetRequest,
  forgetRequests,
  join,
  keep,
  lastAnswer,
  writeCount,
  wrote,
} from "./live-store";

const later = () => {
  let done: (value: string) => void = () => {};
  const promise = new Promise<string>((resolve) => (done = resolve));
  return { promise, done };
};

beforeEach(forgetEverything);

describe("join", () => {
  it("asks once for everyone who asks at the same time", async () => {
    const wait = later();
    const start = vi.fn(() => wait.promise);
    const [one, two] = [join("people", "ada", start), join("people", "ada", start)];
    wait.done("found");
    expect(await Promise.all([one.answer, two.answer])).toEqual(["found", "found"]);
    expect(start).toHaveBeenCalledTimes(1);
  });

  it("asks again once the last request has landed", async () => {
    const start = vi.fn(async () => "found");
    await join("people", "ada", start).answer;
    await join("people", "ada", start).answer;
    expect(start).toHaveBeenCalledTimes(2);
  });

  it("asks again after a failure", async () => {
    await expect(
      join("people", "ada", () => Promise.reject(new Error("down"))).answer,
    ).rejects.toThrow();
    expect(await join("people", "ada", async () => "found").answer).toBe("found");
  });

  it("stops the request only when the last one leaves", () => {
    let signal: AbortSignal | undefined;
    const start = (given: AbortSignal) => {
      signal = given;
      return later().promise;
    };
    const [one, two] = [join("people", "ada", start), join("people", "ada", start)];
    one.leave();
    one.leave();
    expect(signal?.aborted).toBe(false);
    two.leave();
    expect(signal?.aborted).toBe(true);
  });

  it("never joins another person's request", async () => {
    const ada = join("people", "ada", async () => "for ada");
    const ben = join("people", "ben", async () => "for ben");
    expect(await Promise.all([ada.answer, ben.answer])).toEqual(["for ada", "for ben"]);
  });

  it("does not join a request from before a change", () => {
    const start = vi.fn(() => later().promise);
    const old = join("people", "ada", start);
    forgetRequest("people");
    join("people", "ada", start);
    expect(start).toHaveBeenCalledTimes(2);
    old.leave();
    join("people", "ada", start);
    expect(start).toHaveBeenCalledTimes(2);
  });
});

describe("lastAnswer", () => {
  it("is only for the person it was read for", () => {
    keep("people", "ada", ["one"]);
    expect(lastAnswer("people", "ada")).toEqual({ data: ["one"] });
    expect(lastAnswer("people", "ben")).toBeNull();
    expect(lastAnswer("people", null)).toBeNull();
  });

  it("keeps nothing when nobody is signed in", () => {
    keep("people", null, ["one"]);
    expect(lastAnswer("people", null)).toBeNull();
  });

  it("never says from memory that there is nothing yet", () => {
    keep("search", "ada", { id: 1 });
    keep("search", "ada", null);
    expect(lastAnswer("search", "ada")).toBeNull();
  });

  it("is gone after any change, whatever its name", () => {
    const before = changeCount("people");
    keep("meet:1:people", "ada", 1);
    forget("threads");
    expect(lastAnswer("meet:1:people", "ada")).toBeNull();
    expect(changeCount("people")).toBeGreaterThan(before);
  });

  it("stays when a count is only read again", () => {
    keep("goals", "ada", ["one"]);
    const start = vi.fn(() => later().promise);
    join("review", "ada", start);
    forgetRequests("review");
    join("review", "ada", start);
    expect(start).toHaveBeenCalledTimes(2);
    expect(lastAnswer("goals", "ada")).toEqual({ data: ["one"] });
  });

  it("drops the oldest when there are many", () => {
    for (let i = 0; i <= 40; i += 1) keep(`company:${i}`, "ada", i);
    expect(lastAnswer("company:0", "ada")).toBeNull();
    expect(lastAnswer("company:40", "ada")).toEqual({ data: 40 });
  });
});

describe("a recent answer", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("is good enough for a moment, and only then", () => {
    keep("people", "ada", ["one"]);
    vi.advanceTimersByTime(3_000);
    expect(lastAnswer("people", "ada", 3_000)).toEqual({ data: ["one"] });
    vi.advanceTimersByTime(1);
    expect(lastAnswer("people", "ada", 3_000)).toBeNull();
    expect(lastAnswer("people", "ada")).toEqual({ data: ["one"] });
  });

  it("is not good enough once something was saved, even if it arrives after", () => {
    keep("people", "ada", ["one"]);
    const asked = writeCount();
    wrote();
    expect(lastAnswer("people", "ada", 3_000)).toBeNull();
    keep("people", "ada", ["one"], asked);
    expect(lastAnswer("people", "ada", 3_000)).toBeNull();
    expect(lastAnswer("people", "ada")).toEqual({ data: ["one"] });
    keep("people", "ada", ["two"]);
    expect(lastAnswer("people", "ada", 3_000)).toEqual({ data: ["two"] });
  });

  it("is never good enough for someone else, or after a change", () => {
    keep("people", "ada", ["one"]);
    expect(lastAnswer("people", "ben", 3_000)).toBeNull();
    forget("threads");
    expect(lastAnswer("people", "ada", 3_000)).toBeNull();
  });
});

describe("opening another goal", () => {
  it("forgets what belongs to the last goal and keeps what does not", () => {
    for (const key of ["goals", "user", "people", "companies-overview"]) keep(key, "ada", key);
    const ofGoal = forgetGoal();
    expect(lastAnswer("goals", "ada")).toEqual({ data: "goals" });
    expect(lastAnswer("user", "ada")).toEqual({ data: "user" });
    expect(lastAnswer("people", "ada")).toBeNull();
    expect(lastAnswer("companies-overview", "ada")).toBeNull();
    expect(["goals", "user", "people", "review"].map(ofGoal)).toEqual([false, false, true, true]);
  });

  it("joins no request made for the last goal", () => {
    const start = vi.fn(() => later().promise);
    join("people", "ada", start);
    join("goals", "ada", start);
    forgetGoal();
    join("people", "ada", start);
    join("goals", "ada", start);
    expect(start).toHaveBeenCalledTimes(3);
  });

  it("does not let a late answer for the last goal be kept", () => {
    const [people, goals] = [changeCount("people"), changeCount("goals")];
    forgetGoal();
    expect(changeCount("people")).not.toBe(people);
    expect(changeCount("goals")).toBe(goals);
  });
});
