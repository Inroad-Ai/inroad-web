import { describe, expect, it } from "vitest";

import type { IndustryAsk } from "@/lib/data/explore";

import { askText } from "./ask-words";

const say = (state: string, more: Partial<IndustryAsk> = {}) =>
  askText("grid storage", {
    status: "ready",
    data: { state, ...more } as IndustryAsk,
  });

describe("askText", () => {
  it("says how far a build is", () => {
    expect(say("collecting", { name: "Grid storage", companies: 3 })).toContain(
      "3 companies confirmed so far",
    );
    expect(askText("grid storage", null)).toBe("Looking for grid storage.");
  });

  it.each(["user_limit", "daily_limit", "unavailable", "failed", "unclear"])(
    "always gives a next step: %s",
    (state) => {
      expect(say(state)).toMatch(/Open one|open one|Try other words/);
      expect(say(state)).not.toMatch(/No current news|could not read/i);
    },
  );
});
