import { describe, expect, it } from "vitest";

import type { ConnectionPath, MeetPerson } from "@/lib/api-client/meet-people";

import {
  canCompare,
  compareHint,
  compareHref,
  compareIds,
  compareRows,
  firstToMeet,
} from "./compare-people";

const ADA = "11111111-1111-4111-8111-111111111111";
const BEN = "22222222-2222-4222-8222-222222222222";
const CAM = "33333333-3333-4333-8333-333333333333";
const DEE = "44444444-4444-4444-8444-444444444444";

const person = (id: string, patch: Partial<MeetPerson> = {}): MeetPerson => ({
  id,
  name: "Ada Example",
  stage: "found",
  is_new: false,
  has_draft: false,
  conversation: "none",
  ...patch,
});

const city = {
  kind: "same_place" as const,
  yours: "Lahore",
  theirs: "Lahore",
  text: "You and Ada are both in Lahore.",
};
const hiring = {
  kind: "you_can_help" as const,
  yours: "Hired two",
  theirs: "Hiring one",
  text: "They are hiring and you have done it.",
};
const path: ConnectionPath = {
  to_person_id: ADA,
  to_name: "Ada Example",
  via_person_id: BEN,
  via_name: "Ben Example",
  text: "Ben Example and Ada Example are on the same event page",
  source_url: "https://event.example.com",
};

const answersFor = (one: MeetPerson, paths: ConnectionPath[] | null = []) =>
  compareRows([one], paths).map((row) => row.answers[0]);

describe("the people in the address", () => {
  it("goes out and comes back", () => {
    expect(
      compareIds(new URL(compareHref([ADA, BEN]), "http://x").searchParams.get("people")),
    ).toEqual([ADA, BEN]);
  });

  it("drops what is not an id, repeats, and people past the third", () => {
    expect(compareIds(null)).toEqual([]);
    expect(compareIds(`${ADA},nope,,${ADA},../x`)).toEqual([ADA]);
    expect(compareIds([ADA, BEN, CAM, DEE].join(","))).toEqual([ADA, BEN, CAM]);
  });

  it("compares two or three, and says what to do otherwise", () => {
    expect([1, 2, 3, 4].map(canCompare)).toEqual([false, true, true, false]);
    expect([1, 2, 3, 4].map(compareHint)).toEqual([
      "Pick one more to compare",
      null,
      null,
      "Pick 3 or fewer to compare",
    ]);
  });
});

describe("the answers", () => {
  it("answers six questions from what the API knows", () => {
    const known = person(ADA, {
      common_ground: [hiring, city],
      open_to_talk: { quote: "Write to me.", source_url: "https://ada.example.com" },
      email: "ada@example.com",
      fit: 82,
    });
    expect(answersFor(known, [path])).toEqual([
      { text: city.text, yes: true },
      { text: "Yes", detail: hiring.text, yes: true },
      { text: "Yes, they say so", detail: '"Write to me."', yes: true },
      { text: "Maybe Ben Example", detail: path.text, yes: true },
      { text: "Email", yes: true },
      { text: "Strong match", detail: "82 of 100", yes: true },
    ]);
  });

  it("says plainly what is not known, and never ticks it", () => {
    const answers = answersFor(person(ADA));
    expect(answers.map((answer) => answer?.text)).toEqual([
      "Nothing found yet",
      "Not known",
      "Not known",
      "Nobody yet",
      "No email yet",
      "Not scored yet",
    ]);
    expect(answers.some((answer) => answer?.yes)).toBe(false);
  });

  it("does not count an email that bounced as a way to reach them", () => {
    const bounced = person(ADA, { email: "ada@example.com", email_status: "bounced" });
    expect(answersFor(bounced)[4]).toEqual({ text: "No email yet", yes: false });
  });

  it("tells a failed check apart from nobody, and needs no introduction once in touch", () => {
    expect(answersFor(person(ADA), null)[3]?.text).toBe("We could not check this");
    expect(answersFor(person(ADA, { stage: "contacted" }), [path])[3]?.text).toBe(
      "You are already in touch",
    );
  });

  it("keeps one answer for each person, in order", () => {
    const rows = compareRows([person(ADA, { fit: 90 }), person(BEN, { fit: 50 })], []);
    expect(rows[5]?.answers.map((answer) => answer.text)).toEqual([
      "Strong match",
      "Possible match",
    ]);
  });
});

describe("who to meet first", () => {
  it("follows the API's order, not the order they were picked", () => {
    const low = person(ADA, { rank: 40, fit: 95 });
    const high = person(BEN, { rank: 70, fit: 60 });
    expect(firstToMeet([low, high])).toEqual({ kind: "person", person: high });
  });

  it("skips people already written to, turned down, or who said not now", () => {
    const next = person(DEE, { rank: 10 });
    const people = [
      person(ADA, { rank: 90, stage: "contacted" }),
      person(BEN, { rank: 80, outcome: "wrong_person" }),
      person(CAM, { rank: 70, not_now: { since: "2026-12-01T00:00:00Z" } }),
      next,
    ];
    expect(firstToMeet(people)).toEqual({ kind: "person", person: next });
    expect(firstToMeet(people.slice(0, 3))).toEqual({ kind: "nobody_left" });
  });

  it("puts nobody first when they rank the same", () => {
    expect(firstToMeet([person(ADA, { rank: 50 }), person(BEN, { rank: 50 })])).toEqual({
      kind: "tie",
    });
  });
});
