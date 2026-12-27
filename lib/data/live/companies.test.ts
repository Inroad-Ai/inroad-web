import { describe, expect, it } from "vitest";

import { fitReason } from "./companies";

describe("fitReason", () => {
  it("shows a posting date as a public fact, not our inference", () => {
    expect(fitReason("3 days ago")).toEqual({
      text: "Posted 3 days before we found it",
      source: "public",
    });
    expect(fitReason("Today").text).toBe("Posted the day we found it");
    expect(fitReason("1 days ago").text).toBe("Posted 1 day before we found it");
  });

  it("leaves our own judgement marked as inferred", () => {
    expect(fitReason("Matches your target backend engineer").source).toBe("inferred");
  });
});
