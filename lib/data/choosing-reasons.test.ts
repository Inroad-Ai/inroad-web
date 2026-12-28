import { describe, expect, it } from "vitest";

import type { PreviewPerson, PreviewSignal, Weights } from "@/lib/api-client/meet-people";

import { moveOf, movesSummary, ruleRows, scoreWords, whyHere, whyMoved } from "./choosing-reasons";

const SAVED: Weights = {
  role: 50,
  field: 25,
  place: 25,
  subject: 30,
  open_to_talk: 10,
  can_help: 10,
};

const signal = (
  key: PreviewSignal["key"],
  result: PreviewSignal["result"],
  effect = 0,
): PreviewSignal => ({ key, result, effect });

const person = (name: string, before: number, after: number, more: Partial<PreviewPerson> = {}) =>
  ({
    person_id: name,
    name,
    before,
    after,
    rank: 50,
    rank_before: 50,
    new_here: false,
    signals: [],
    ...more,
  }) as PreviewPerson;

describe("whyMoved", () => {
  const more = { ...SAVED, place: 90 };
  const less = { ...SAVED, place: 0 };
  const why = (who: PreviewPerson, tried: Weights, people = [who]) =>
    whyMoved(who, people, SAVED, tried);

  it("names the rule that moved them and whether it counts more or less", () => {
    const near = [signal("role", "partial"), signal("place", "match", 9)];
    const far = [signal("role", "match"), signal("place", "no", -20)];

    expect(why(person("Ana", 3, 1, { rank: 80, rank_before: 71, signals: near }), more)).toBe(
      "They are where you asked, and that counts more now.",
    );
    expect(why(person("Bo", 1, 3, { rank: 50, rank_before: 70, signals: far }), more)).toBe(
      "They are somewhere else, and that counts more now.",
    );
    expect(
      why(
        person("Bo", 3, 1, { rank: 90, rank_before: 70, signals: [signal("place", "no", 20)] }),
        less,
      ),
    ).toBe("They are somewhere else, and that counts less now.");
  });

  it("takes the biggest of several changes, and only one that went the same way", () => {
    const signals = [
      signal("role", "match", 2),
      signal("place", "match", 12),
      signal("subject", "no", -30),
    ];
    expect(why(person("Ana", 2, 1, { rank: 60, signals }), more)).toBe(
      "They are where you asked, and that counts more now.",
    );
  });

  it("explains when not knowing something still helps or hurts", () => {
    const up = person("Ana", 2, 1, { rank: 60, signals: [signal("can_help", "unknown", 4)] });
    const down = person("Bo", 1, 2, { rank: 40, signals: [signal("can_help", "unknown", -4)] });

    expect(why(up, { ...SAVED, can_help: 90 })).toBe(
      "We do not know if you can help them. That counts more now, but costs them little.",
    );
    expect(why(down, { ...SAVED, can_help: 0 })).toBe(
      "We do not know if you can help them. That counts less now, so the other rules decide more.",
    );
  });

  it("says who went past them when their own score did not explain it", () => {
    const cy = person("Cy", 2, 3);
    const people = [person("Ana", 3, 1), person("Bo", 4, 2), cy, person("Dee", 1, 4)];

    expect(why(cy, more, people)).toBe("Ana and Bo went ahead of them.");
    expect(why(person("Ana", 2, 1), more, [person("Bo", 1, 2)])).toBe("Bo went below them.");
    expect(why(cy, more, [...people, person("Eli", 5, 1)])).toBe(
      "Ana and 2 others went ahead of them.",
    );
  });

  it("explains a move that a job title caused", () => {
    expect(why(person("Ana", 2, 1), SAVED)).toBe("Somebody above them is now left out.");
    expect(why(person("Ana", 5, 1, { new_here: true }), SAVED)).toBe(
      "You no longer leave out their job title.",
    );
  });

  it("gives the reason for their place when they did not move", () => {
    expect(why(person("Ana", 1, 1, { signals: [signal("role", "match")] }), more)).toBe(
      "Their role fits.",
    );
  });
});

describe("whyHere", () => {
  it("names the two strongest matches, by how much each counts", () => {
    const signals = [
      signal("place", "match"),
      signal("role", "partial"),
      signal("subject", "match"),
    ];
    expect(whyHere(person("Ana", 1, 1, { signals }), SAVED)).toBe(
      "They talk about why you want to meet, and they are where you asked.",
    );
  });

  it("leaves out a rule that is ignored, and says when nothing matches", () => {
    const signals = [signal("role", "match"), signal("place", "no")];
    expect(whyHere(person("Ana", 1, 1, { signals }), { ...SAVED, role: 0 })).toBe(
      "Nothing we found matches what you asked for yet.",
    );
  });

  it("does not invent a reason for someone never checked", () => {
    expect(whyHere(person("Ana", 9, 9, { rank: null }), SAVED)).toBe(
      "Not checked yet, so they come last.",
    );
    expect(whyHere(person("Ana", 1, 1, { signals: undefined }), SAVED)).toBe("");
  });
});

describe("movesSummary", () => {
  it("counts who goes up and down, and names a new first person", () => {
    const people = [person("Ana", 3, 1), person("Bo", 1, 2), person("Cy", 2, 3)];
    expect(movesSummary(people)).toBe("1 person goes up and 2 down. Ana is now first.");
    expect(movesSummary([person("Ana", 1, 1)])).toBe("Nobody changes place.");
    expect(movesSummary([person("Ana", 1, 1), person("Bo", 4, 2), person("Cy", 5, 3)])).toBe(
      "2 people go up.",
    );
  });
});

describe("one person's rules", () => {
  it("lists every rule found, in the order of the sliders", () => {
    const signals = [signal("place", "no", -8.2), signal("role", "match")];
    expect(ruleRows(person("Ana", 1, 1, { signals }), { ...SAVED, place: 90 })).toEqual([
      {
        key: "role",
        fact: "Their role fits",
        counts: "Counts: Some",
        effect: null,
      },
      {
        key: "place",
        fact: "They are somewhere else",
        counts: "Counts: Very important",
        effect: "down",
      },
    ]);
  });

  it("says when a rule does not count", () => {
    const signals = [signal("role", "match")];
    expect(ruleRows(person("Ana", 1, 1, { signals }), { ...SAVED, role: 0 })[0]?.counts).toBe(
      "Does not count",
    );
  });

  it("shows the old score only when it changed", () => {
    expect(scoreWords(person("Ana", 1, 1))).toBe("Score 50 out of 100");
    expect(scoreWords(person("Ana", 2, 1, { rank: 78, rank_before: 64 }))).toBe(
      "Score 78 out of 100, was 64",
    );
    expect(scoreWords(person("Ana", 1, 1, { rank: null }))).toBeNull();
  });

  it("marks someone who is back on the list", () => {
    expect(moveOf(person("Ana", 9, 2, { new_here: true }))).toEqual({ text: "Back", way: "up" });
    expect(moveOf(person("Ana", 1, 2))).toEqual({ text: "Down 1", way: "down" });
  });
});
