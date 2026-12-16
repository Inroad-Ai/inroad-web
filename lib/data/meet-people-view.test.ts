import { describe, expect, it } from "vitest";

import type { MeetPeopleRun, MeetPerson } from "@/lib/api-client/meet-people";

import {
  detailIntent,
  intentFrom,
  needsAccounts,
  progressSteps,
  shownNotes,
  topPeople,
  viewOf,
  wayIn,
  widenIntent,
} from "./meet-people-view";

function person(name: string, extra: Partial<MeetPerson> = {}): MeetPerson {
  return {
    id: name.toLowerCase().replace(/\s/g, "-"),
    name,
    title: "Product Manager",
    org: "Payfast",
    stage: "found",
    links: {},
    found_by: ["event"],
    sources: [
      {
        kind: "event",
        url: "https://lu.ma/x",
        quote: `${name} is a Product Manager.`,
        seen_at: "2026-12-16T09:00:00Z",
      },
    ],
    ...extra,
  };
}

const FIVE = ["Ayesha Khan", "Bilal Ahmed", "Sara Malik", "Usman Tariq", "Hina Raza"].map((n) =>
  person(n),
);

function run(extra: Partial<MeetPeopleRun> = {}): MeetPeopleRun {
  return {
    run_id: "r1",
    status: "completed",
    step: "save",
    people: FIVE,
    notes: [],
    needs_detail: false,
    widen_prompts: [],
    ...extra,
  };
}

describe("viewOf", () => {
  it("is none before any search", () => {
    expect(viewOf(null)).toBe("none");
  });

  it("is running while pending or running", () => {
    expect(viewOf(run({ status: "pending" }))).toBe("running");
    expect(viewOf(run({ status: "running", step: "wait" }))).toBe("running");
  });

  it("is failed with the run's message kept", () => {
    expect(viewOf(run({ status: "failed", error: "The people search failed." }))).toBe("failed");
  });

  it("asks for detail when the goal was too vague", () => {
    expect(viewOf(run({ needs_detail: true, people: [] }))).toBe("needs_detail");
  });

  it("is too few under three people, ready from three", () => {
    expect(viewOf(run({ people: FIVE.slice(0, 2) }))).toBe("too_few");
    expect(viewOf(run({ people: FIVE.slice(0, 3) }))).toBe("ready");
  });
});

describe("the accounts note", () => {
  const note = "Connect Hunter or Apollo on the Integrations page to find work emails";

  it("is found and kept out of the other notes", () => {
    const r = run({ notes: [note, "We found 2 people."] });
    expect(needsAccounts(r)).toBe(true);
    expect(shownNotes(r)).toEqual(["We found 2 people."]);
    expect(needsAccounts(run())).toBe(false);
  });
});

describe("progressSteps", () => {
  it("follows the API's step and marks the current one running", () => {
    const steps = progressSteps(run({ status: "running", step: "team_pages" }));
    expect(steps.map((s) => [s.label, s.state])).toEqual([
      ["Planning", "done"],
      ["Searching", "done"],
      ["Reading pages", "running"],
    ]);
  });

  it("ends on Done when completed", () => {
    const steps = progressSteps(run());
    expect(steps).toHaveLength(6);
    expect(steps.every((s) => s.state === "done")).toBe(true);
  });
});

describe("topPeople and wayIn", () => {
  it("shows the best five", () => {
    expect(topPeople(run({ people: [...FIVE, person("Sixth One")] }))).toHaveLength(5);
  });

  it("prefers an email, then a profile, then says none", () => {
    expect(wayIn(person("A B", { email: "a@b.io", email_status: "verified" }))).toEqual({
      kind: "email",
      value: "a@b.io",
      status: "verified",
    });
    expect(wayIn(person("A B", { links: { linkedin: "https://linkedin.com/in/ab" } }))).toEqual({
      kind: "profile",
      url: "https://linkedin.com/in/ab",
      label: "LinkedIn",
    });
    expect(wayIn(person("A B"))).toEqual({ kind: "none" });
  });
});

describe("changing the goal to search again", () => {
  const intent = intentFrom({ who: "Climate investors", where: ["Lahore"], extra: 1 });

  it("reads only the goal's known fields", () => {
    expect(intent).toEqual({ who: "Climate investors", why: "", where: ["Lahore"], leave_out: [] });
  });

  it("puts a place answer into where, once", () => {
    const wider = widenIntent(intent, "Any city in Pakistan?", "Karachi");
    expect(wider.where).toEqual(["Lahore", "Karachi"]);
    expect(widenIntent(wider, "Which city?", "karachi").where).toEqual(["Lahore", "Karachi"]);
  });

  it("adds anything else to who", () => {
    expect(widenIntent(intent, "Which stage?", "seed funds").who).toBe(
      "Climate investors (seed funds)",
    );
    expect(widenIntent(intent, "Which stage?", "  ")).toBe(intent);
  });

  it("replaces who when more detail is given", () => {
    expect(detailIntent(intent, "Founders").who).toBe("Founders");
    expect(detailIntent(intent, "x".repeat(300)).who).toHaveLength(200);
  });
});
