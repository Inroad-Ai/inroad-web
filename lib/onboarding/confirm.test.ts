import { describe, expect, it } from "vitest";

import type { UnderstandResult } from "@/lib/api-client/pending-paths";

import { confirmAnswers, hasFullName, skippedAnswers, splitFullName } from "./confirm";

const result = (over: Partial<UnderstandResult> = {}): UnderstandResult => ({
  about: [],
  goal: [],
  confirm: null,
  meaning: "",
  suggested_journey: "job_seeker",
  fields: {
    target_roles: [],
    work_preference: ["remote"],
    regions: [],
    location: "Lahore",
    years_experience: 4,
    skills: ["Python"],
  },
  ...over,
});

describe("names", () => {
  it("splits first and last", () => {
    expect(splitFullName("  Sam  Rivera Example ")).toEqual(["Sam", "Rivera Example"]);
    expect(splitFullName(null)).toEqual(["", ""]);
    expect(hasFullName("Sam")).toBe(false);
    expect(hasFullName("Sam Rivera")).toBe(true);
  });
});

describe("confirmAnswers", () => {
  it("needs a first and last name", () => {
    expect(confirmAnswers({ result: result(), name: "Sam", rows: [] })).toBeNull();
  });

  it("takes the name read from the answers when none is saved", () => {
    const read = result({ about: [{ label: "Name", value: "Sam Rivera", source: "told" }] });
    expect(confirmAnswers({ result: read, name: null, rows: [] })?.name).toBe("Sam Rivera");
    const unstated = result({ about: [{ label: "Name", value: "Not stated", source: "told" }] });
    expect(confirmAnswers({ result: unstated, name: null, rows: [] })).toBeNull();
  });

  it("falls back to the role held now when no target role was read", () => {
    const rows = [
      {
        key: "role" as const,
        value: "Data Analyst",
        source: "public" as const,
        basis: "likely" as const,
      },
    ];
    const done = confirmAnswers({ result: result(), name: "Sam Rivera", rows });
    expect(done?.confirmed.fields.target_roles).toEqual(["Data Analyst"]);
    const read = result({ about: [{ label: "Role", value: "Designer", source: "told" }] });
    expect(
      confirmAnswers({ result: read, name: "Sam Rivera", rows: [] })?.confirmed.fields.target_roles,
    ).toEqual(["Designer"]);
  });

  it("keeps the roles that were read, the other fields and the intent", () => {
    const read = result();
    read.fields.target_roles = ["Backend Engineer"];
    const done = confirmAnswers({
      result: read,
      name: "Sam Rivera",
      rows: [],
      intent: { who: "founders" },
    });
    expect(done?.confirmed).toEqual({
      fields: {
        target_roles: ["Backend Engineer"],
        work_preference: ["remote"],
        regions: [],
        location: "Lahore",
        years_experience: 4,
        skills: ["Python"],
      },
      intent: { who: "founders" },
    });
  });
});

describe("skippedAnswers", () => {
  it("keeps only the role found in step 1", () => {
    expect(skippedAnswers([{ key: "role", value: " Nurse " }]).fields.target_roles).toEqual([
      "Nurse",
    ]);
  });

  it("is empty when nothing was found", () => {
    expect(skippedAnswers([])).toEqual({
      fields: {
        target_roles: [],
        work_preference: [],
        regions: [],
        location: null,
        years_experience: null,
        skills: [],
      },
      intent: {},
    });
  });
});
