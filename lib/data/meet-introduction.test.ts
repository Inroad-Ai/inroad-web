import { describe, expect, it } from "vitest";

import type { MeetPerson } from "@/lib/api-client/meet-people";

import { bestToShow, clockTime, secondsToSay, whatWorked } from "./meet-introduction";

const person = (over: Partial<MeetPerson>) => ({ name: "A", ...over }) as MeetPerson;

describe("introduction sums", () => {
  it("times the words at about two and a half a second", () => {
    expect(secondsToSay("")).toBe(0);
    expect(secondsToSay("Hi")).toBe(1);
    expect(secondsToSay(Array(35).fill("word").join(" "))).toBe(14);
    expect(clockTime(74.6)).toBe("1:14");
  });

  it("says what worked only from three messages sent", () => {
    const people = [person({ stage: "contacted" }), person({ stage: "replied" })];
    expect(whatWorked(people)).toBeNull();
    expect(whatWorked([...people, person({ stage: "replied" }), person({})])).toBe(
      "2 of 3 people you wrote to answered.",
    );
  });

  it("shows the line to the best ranked person who is still relevant", () => {
    const people = [
      person({ name: "Low", rank: 10 }),
      person({ name: "Out", rank: 90, outcome: "wrong_person" }),
      person({ name: "Top", rank: 80 }),
    ];
    expect(bestToShow(people)?.name).toBe("Top");
    expect(bestToShow([])).toBeNull();
  });
});
