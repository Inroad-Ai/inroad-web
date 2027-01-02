import { describe, expect, it } from "vitest";

import { stoppedHere, stoppingRun } from "./stopped";

describe("stoppingRun", () => {
  it("knows the run while it is being stopped and after", async () => {
    await stoppingRun("a", async () => expect(stoppedHere("a")).toBe(true));
    expect(stoppedHere("a")).toBe(true);
    expect(stoppedHere("b")).toBe(false);
  });

  it("forgets a run that could not be stopped, so its end is still news", async () => {
    await expect(stoppingRun("c", () => Promise.reject(new Error("offline")))).rejects.toThrow();
    expect(stoppedHere("c")).toBe(false);
  });
});
