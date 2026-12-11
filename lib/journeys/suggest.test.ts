import { describe, expect, it } from "vitest";

import { suggestJourney } from "./suggest";

describe("suggestJourney", () => {
  it("returns explore with no goal", () => {
    expect(suggestJourney(null)).toBe("explore");
    expect(suggestJourney("   ")).toBe("explore");
  });

  it("returns explore when nothing matches", () => {
    expect(suggestJourney("Spend more time outdoors")).toBe("explore");
  });

  it("matches each journey", () => {
    expect(suggestJourney("Find a mentor")).toBe("meet_people");
    expect(suggestJourney("Find customers for my product")).toBe("founder");
    expect(suggestJourney("Find my next role")).toBe("job_seeker");
    expect(suggestJourney("Understand the climate industry")).toBe("explore");
  });

  it("matches at the start of a word, so plurals and endings count", () => {
    expect(suggestJourney("Look at open roles")).toBe("job_seeker");
    expect(suggestJourney("Meeting people in design")).toBe("meet_people");
  });

  it("does not match in the middle of a word", () => {
    expect(suggestJourney("Improve my crossword skills")).toBe("explore");
  });

  it("first match wins when a sentence fits two journeys", () => {
    expect(suggestJourney("Find a mentor to help me find customers")).toBe("meet_people");
    expect(suggestJourney("Launch my startup and learn the industry")).toBe("founder");
    expect(suggestJourney("Find a role and learn the industry")).toBe("job_seeker");
  });

  it("reads job words before founder words", () => {
    expect(suggestJourney("A role at a startup")).toBe("job_seeker");
    expect(suggestJourney("Network engineer job")).toBe("job_seeker");
  });

  it("reads customers and investors as a founder goal", () => {
    expect(suggestJourney("Meet customers for my product")).toBe("founder");
    expect(suggestJourney("Connect with investors")).toBe("founder");
  });

  it("falls back to the founder journey when the person calls themselves a founder", () => {
    expect(suggestJourney("", "I am a founder building clinic software")).toBe("founder");
    expect(suggestJourney("", "I run operations for a logistics team")).toBe("explore");
    expect(suggestJourney("Find my next role", "Founder of a small studio")).toBe("job_seeker");
  });

  it("ignores case", () => {
    expect(suggestJourney("FIND MY NEXT ROLE")).toBe("job_seeker");
  });
});
