import { describe, expect, it } from "vitest";

import { askInstead, failsACheck, ownCheck, ratingOf, rulesLine, wordsFrom } from "./fit";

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

  it("says in words how many rules fit", () => {
    expect(rulesLine({ checks: [check("pass"), check("unknown"), check("fail")] })).toBe(
      "Fits 1 of your 3 rules. Check yourself: unknown",
    );
    const open = (id: string, label: string) => ({ ...check("unknown"), id, label });
    expect(
      rulesLine({
        checks: [check("pass"), open("signals", "Shows a buying signal"), open("own-1", "Chat")],
      }),
    ).toBe("Fits 1 of your 3 rules. Check yourself: shows a buying signal and 1 more");
    expect(rulesLine({ checks: [check("pass"), check("pass")] })).toBe("Fits all 2 of your rules");
    expect(rulesLine({ checks: [check("fail")] })).toBe("Does not fit your rule");
    expect(rulesLine({ checks: [check("unknown")] })).toBe("");
    expect(rulesLine({ checks: [] })).toBe("");
    expect(failsACheck({ checks: [check("unknown")] })).toBe(false);
    expect(failsACheck({ checks: [check("fail")] })).toBe(true);
  });

  it("turns a rule nobody could answer into something to do", () => {
    expect(askInstead({ id: "tools", label: "Uses a tool you work with" })).toBe(
      "Ask which tools they use",
    );
    expect(askInstead({ id: "own-1", label: "Has a support chat" })).toBe(
      "Ask about this: has a support chat",
    );
  });

  it("reads typed words and makes a new check with its own id", () => {
    expect(wordsFrom(" AI agent, chat ,,x, chat")).toEqual(["AI agent", "chat"]);
    const first = ownCheck([], " Uses chat ", ["chat"], "mentions");
    expect(first).toMatchObject({ id: "own-1", label: "Uses chat" });
    expect(ownCheck([first], "No schools", ["school"], "avoid").id).toBe("own-2");
  });
});
