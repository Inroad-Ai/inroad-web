import { describe, expect, it } from "vitest";

import {
  isOldPosting,
  mainReason,
  matchReason,
  plainDate,
  postedLine,
  uniqueReasons,
} from "./match-reason";

describe("matchReason", () => {
  it("shows a posting date as a public fact, not our inference", () => {
    expect(matchReason("3 days ago")).toEqual({
      text: "Posted 3 days before we found it",
      source: "public",
    });
    expect(matchReason("Today").text).toBe("Posted the day we found it");
    expect(matchReason("1 days ago").text).toBe("Posted 1 day before we found it");
  });

  it.each([
    "Remote, open to Pakistan (Worldwide)",
    "Onsite in Karachi, Pakistan",
    "London, UK, with visa sponsorship; UK licensed sponsor",
    "Hiring post on Hacker News, 2026-12-03",
  ])("marks what the posting says as a public source: %s", (text) => {
    expect(matchReason(text).source).toBe("public");
  });

  it.each([
    "Matches your target Backend Engineer",
    "3 of 5 it asks for, 2 shown in your work",
    "It names 4 of yours",
    "Senior level, fits your 6 years",
  ])("marks a comparison with the profile as one: %s", (text) => {
    expect(matchReason(text).source).toBe("compared");
  });

  it.each(["Close to your target Backend Engineer", "A kind of role you have done before"])(
    "leaves our own judgement marked as inferred: %s",
    (text) => {
      expect(matchReason(text).source).toBe("inferred");
    },
  );

  it("says what is counted and writes dates in words", () => {
    expect(matchReason("3 of 5 it asks for, 2 shown in your work").text).toBe(
      "3 of 5 skills it asks for, 2 shown in your work",
    );
    expect(matchReason("It names 4 of yours").text).toBe("It names 4 of your skills");
    expect(matchReason("Open role on their own job board, seen 2026-12-20").text).toBe(
      "Open role on their own job board, seen 20 Dec 2026",
    );
  });
});

describe("uniqueReasons", () => {
  it("keeps the first of two that say the same", () => {
    const twice = [
      matchReason("London, with visa sponsorship"),
      matchReason("London with visa sponsorship"),
    ];
    expect(uniqueReasons(twice)).toEqual([twice[0]]);
  });
});

describe("mainReason", () => {
  it("prefers why it fits over proof that the job exists", () => {
    const proof = "Open role on their own job board, seen 2026-12-20";
    expect(mainReason([proof, "Matches your target Backend Engineer"])).toBe(
      "Matches your target Backend Engineer",
    );
    expect(mainReason([proof])).toBe("Open role on their own job board, seen 20 Dec 2026");
    expect(mainReason([])).toBeNull();
    expect(mainReason(null)).toBeNull();
  });
});

describe("isOldPosting", () => {
  const now = Date.parse("2026-12-28");
  it("is true only past 90 days, and never without a date", () => {
    expect(isOldPosting("2026-08-30", now)).toBe(true);
    expect(isOldPosting("2026-12-20", now)).toBe(false);
    expect(isOldPosting("We are hiring", now)).toBe(false);
  });
});

describe("postedLine", () => {
  it("reads a stored date and nothing else", () => {
    expect(plainDate("2026-12-03")).toBe("3 Dec 2026");
    expect(postedLine("2026-12-03T10:00:00Z")).toBe("Posted 3 Dec 2026");
    expect(postedLine("We are hiring two engineers")).toBeNull();
    expect(postedLine(null)).toBeNull();
  });
});
