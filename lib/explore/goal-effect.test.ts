import { describe, expect, it } from "vitest";

import { goalEffect, isGoalSearch, preparingText, stillPreparing } from "./goal-effect";

const search = (words: string, ready = false, location: string | null = null) => ({
  words,
  ready,
  location,
});

describe("goalEffect", () => {
  it("names the industry once it is open", () => {
    expect(goalEffect({ name: "Climate tech", words: "climate tech", first: "Robotics" })).toBe(
      "These open on Climate tech, because it is your industry.",
    );
  });

  it("says what shows while it is not open", () => {
    expect(goalEffect({ words: "Marine robots", first: "Robotics" })).toBe(
      "Marine robots is not open yet. Until it is, Home shows news from the other industries, and People and Learn open on Robotics.",
    );
  });

  it("names no other industry when there is none", () => {
    expect(goalEffect({})).toBe("Your goal names no industry yet.");
    expect(goalEffect({ words: "Marine robots" })).toBe("Marine robots is not open yet.");
  });
});

describe("stillPreparing", () => {
  it("leaves out ready searches and the goal's own", () => {
    const rows = [search("Marine  Robots"), search("Fintech", true), search("Food supply")];
    expect(stillPreparing(rows, "marine robots").map((s) => s.words)).toEqual(["Food supply"]);
  });

  it("keeps the goal's words when they were asked for one place", () => {
    expect(isGoalSearch(search("Marine robots", false, "London"), "marine robots")).toBe(false);
  });

  it("keeps everything when the goal has no words", () => {
    expect(stillPreparing([search("Food supply")])).toHaveLength(1);
  });
});

describe("preparingText", () => {
  it("counts one and many", () => {
    expect(preparingText(1)).toBe(
      "1 search is being prepared. Press it below to see how far it is.",
    );
    expect(preparingText(3)).toBe(
      "3 searches are being prepared. Press one below to see how far it is.",
    );
  });
});
