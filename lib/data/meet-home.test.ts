import { describe, expect, it } from "vitest";

import type { MeetPeopleRun, MeetPerson } from "@/lib/api-client/meet-people";

import {
  funnelOf,
  homeLead,
  homeLine,
  isFirstDay,
  leadWords,
  needsOf,
  nextToWrite,
  weekRows,
} from "./meet-home";
import { barLevel, menuCounts, metProgress } from "./meet-menu";

const NOW = Date.parse("2026-03-10T09:00:00Z");

const person = (id: string, patch: Record<string, unknown> = {}) =>
  ({
    id,
    name: `${id} Example`,
    sources: [],
    conversation: "none",
    stage: "new",
    email: `${id.toLowerCase()}@example.com`,
    email_status: "verified",
    ...patch,
  }) as unknown as MeetPerson;

const run = (counts: Record<string, number>) => ({ counts }) as unknown as MeetPeopleRun;

describe("funnelOf", () => {
  it("narrows from what was read to who was met", () => {
    const people = [person("Ada", { conversation: "met" }), person("Bo", { has_draft: true })];
    expect(funnelOf(people, run({ pages_read: 40 })).map((s) => [s.label, s.value])).toEqual([
      ["Pages read", 40],
      ["Worth meeting", 2],
      ["Written", 2],
      ["Sent", 1],
      ["Answered", 1],
      ["Met", 1],
    ]);
    expect(funnelOf(people, null)[0]?.label).toBe("Worth meeting");
  });
});

describe("what needs her most", () => {
  const late = person("Lee", {
    conversation: "met",
    meeting: { promises: [{ text: "Send the notes", done: false, due: "2026-03-01" }] },
  });

  it("puts an answer before a late promise", () => {
    const people = [late, person("Ada", { conversation: "answered" })];
    expect(needsOf(people, NOW).map((n) => n.kind)).toEqual(["answered", "late"]);
    expect(homeLine(people, NOW)).toBe("Ada answered, and your promise to Lee is late.");
  });

  it("asks again only when the month has come", () => {
    const later = person("Bo", { conversation: "sent", not_now: { ask_again_on: "2026-06-01" } });
    const due = person("Cy", { conversation: "sent", not_now: { ask_again_on: "2026-03-01" } });
    expect(needsOf([later, due], NOW).map((n) => n.person.id)).toEqual(["Cy"]);
  });

  it("falls back to the best person to write to", () => {
    expect(homeLead([person("Ada")], NOW)?.button).toBe("Write the first message");
    expect(homeLead([person("Ada", { email: null })], NOW)?.kind).toBe("found");
    expect(homeLead([], NOW)).toBeNull();
  });

  it("picks someone with a real reason over a thin top pick", () => {
    const thin = person("Ada", { fit: 95, rank: 95 });
    const real = person("Bo", {
      fit: 60,
      rank: 60,
      common_ground: [
        { kind: "same_problem", yours: "heat pumps", theirs: "heat pumps", text: "Heat pumps" },
      ],
    });
    expect(homeLead([thin, real], NOW)?.person.id).toBe("Bo");
  });

  it("lists this week's calls and what she owes", () => {
    const call = person("Di", {
      conversation: "call_booked",
      meeting: { status: "planned", starts_at: "2026-03-12T10:00:00Z" },
    });
    const rows = weekRows([call, late], NOW);
    expect(rows.map((r) => [r.key, r.day])).toEqual([
      ["owed-Lee-0", "10 Mar"],
      ["call-Di", "12 Mar"],
    ]);
  });

  it("keeps the week for calls and promises, however many answers wait", () => {
    const call = person("Di", {
      conversation: "call_booked",
      meeting: { status: "planned", starts_at: "2026-03-12T10:00:00Z" },
    });
    const answers = ["A", "B", "C", "D", "E", "F", "G"].map((id) =>
      person(id, { conversation: "answered" }),
    );
    expect(weekRows([...answers, call], NOW).map((r) => r.key)).toEqual(["call-Di"]);
    expect(needsOf(answers, NOW)).toHaveLength(7);
  });
});

describe("isFirstDay", () => {
  it("lasts until somebody is sent something", () => {
    const fresh = [person("Ada"), person("Bo", { conversation: "written", has_draft: true })];
    expect(isFirstDay(fresh)).toBe(true);
    expect(isFirstDay([...fresh, person("Cy", { conversation: "sent" })])).toBe(false);
    expect(isFirstDay([...fresh, person("Di", { stage: "contacted" })])).toBe(false);
  });

  it("needs somebody worth meeting", () => {
    expect(isFirstDay([])).toBe(false);
    expect(isFirstDay([person("Ada", { outcome: "wrong_person" })])).toBe(false);
  });
});

describe("the large card", () => {
  const answered = (patch: Record<string, unknown> = {}) =>
    leadWords(needsOf([person("Ada", { conversation: "answered", ...patch })], NOW)[0]!, NOW);

  it("says who and when once, and the next step once", () => {
    const answer = { their_text: "Yes, gladly.", received_at: "2026-03-08T09:00:00Z" };
    expect(answered({ answer })).toEqual({
      tag: "Ada Example answered 2 days ago",
      title: "Answer Ada",
      quote: "Yes, gladly.",
    });
    expect(answered().tag).toBe("Ada Example answered");
  });
});

describe("nextToWrite", () => {
  it("lists people with an email who are not on the page yet", () => {
    const people = [
      person("Ada"),
      person("Bo", { conversation: "sent" }),
      person("Cy", { email: null }),
      person("Di"),
    ];
    expect(nextToWrite(people, ["Di"]).map((p) => p.id)).toEqual(["Ada"]);
  });
});

describe("the menu numbers", () => {
  it("counts people and written messages", () => {
    const counts = menuCounts([person("Ada", { conversation: "written" }), person("Bo")]);
    expect([counts.people, counts.messages]).toEqual([2, 1]);
  });

  it("draws a bar for each person to meet, or one past ten", () => {
    const met = [person("Ada", { conversation: "met" })];
    expect(metProgress(met, null)).toMatchObject({ label: "1 of 5 people met" });
    expect(metProgress(met, null).bars).toEqual([true, false, false, false, false]);
    expect(metProgress(met, 20).bars).toEqual([false]);
  });

  it("gives an empty column no bar", () => {
    expect([barLevel(0, 4), barLevel(1, 8), barLevel(8, 8)]).toEqual([0, 1, 4]);
  });
});
