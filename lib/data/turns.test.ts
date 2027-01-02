import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { takeTurn } from "./turns";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it("gives one turn to all the timers that go off together", () => {
  expect([1, 2, 3].map(() => takeTurn("match", 2_000))).toEqual([true, false, false]);
  expect(takeTurn("goal-work:1", 4_000)).toBe(true);
  vi.advanceTimersByTime(2_000);
  expect([1, 2, 3].map(() => takeTurn("match", 2_000))).toEqual([true, false, false]);
});
