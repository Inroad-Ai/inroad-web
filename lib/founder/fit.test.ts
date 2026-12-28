import { describe, expect, it } from "vitest";

import { checksSummary, failsACheck, ownCheck, ratingOf, wordsFrom } from "./fit";

const check = (result: "pass" | "fail" | "unknown") => ({
  id: result,
  label: result,
  result,
  reason: "",
});

describe("fit", () => {
  it("has no rating while a company is being read", () => {
    const fit = { rating: "strong" as const, score: 90 };
    expect(ratingOf({ fit })).toBe("strong");
    expect(ratingOf({ fit, checking: true })).toBeNull();
    expect(ratingOf({})).toBeNull();
  });

  it("sums up the checks", () => {
    expect(checksSummary({ checks: [check("pass"), check("unknown"), check("fail")] })).toBe(
      "1 of 3 checks pass, 1 not known",
    );
    expect(checksSummary({ checks: [] })).toBe("");
    expect(failsACheck({ checks: [check("unknown")] })).toBe(false);
    expect(failsACheck({ checks: [check("fail")] })).toBe(true);
  });

  it("reads typed words and makes a new check with its own id", () => {
    expect(wordsFrom(" AI agent, chat ,,x, chat")).toEqual(["AI agent", "chat"]);
    const first = ownCheck([], " Uses chat ", ["chat"], "mentions");
    expect(first).toMatchObject({ id: "own-1", label: "Uses chat" });
    expect(ownCheck([first], "No schools", ["school"], "avoid").id).toBe("own-2");
  });
});
