import { beforeEach, describe, expect, it, vi } from "vitest";

import { forget, forgetEverything, forgetRequest, join, keep, lastAnswer } from "./live-store";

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
    const [one, two] = [join("people", start), join("people", start)];
    wait.done("found");
    expect(await Promise.all([one.answer, two.answer])).toEqual(["found", "found"]);
    expect(start).toHaveBeenCalledTimes(1);
  });

  it("asks again once the last request has landed", async () => {
    const start = vi.fn(async () => "found");
    await join("people", start).answer;
    await join("people", start).answer;
    expect(start).toHaveBeenCalledTimes(2);
  });

  it("asks again after a failure", async () => {
    await expect(join("people", () => Promise.reject(new Error("down"))).answer).rejects.toThrow();
    expect(await join("people", async () => "found").answer).toBe("found");
  });

  it("stops the request only when the last one leaves", () => {
    let signal: AbortSignal | undefined;
    const start = (given: AbortSignal) => {
      signal = given;
      return later().promise;
    };
    const [one, two] = [join("people", start), join("people", start)];
    one.leave();
    one.leave();
    expect(signal?.aborted).toBe(false);
    two.leave();
    expect(signal?.aborted).toBe(true);
  });

  it("does not join a request from before a change", () => {
    const start = vi.fn(() => later().promise);
    const old = join("people", start);
    forgetRequest("people");
    join("people", start);
    expect(start).toHaveBeenCalledTimes(2);
    old.leave();
    join("people", start);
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

  it("is gone after a change to anything under its name", () => {
    keep("meet:1:people", "ada", 1);
    keep("goals", "ada", 2);
    forget("meet:1");
    expect(lastAnswer("meet:1:people", "ada")).toBeNull();
    expect(lastAnswer("goals", "ada")).toEqual({ data: 2 });
  });

  it("drops the oldest when there are many", () => {
    for (let i = 0; i <= 40; i += 1) keep(`company:${i}`, "ada", i);
    expect(lastAnswer("company:0", "ada")).toBeNull();
    expect(lastAnswer("company:40", "ada")).toEqual({ data: 40 });
  });
});
