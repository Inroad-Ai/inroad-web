import { describe, expect, it } from "vitest";

import type { CompanyDetail } from "@/lib/types";

import { byPick, contactFor } from "./contact-choice";

type Row = CompanyDetail["people"][number];

const row = (id: string, fields: Partial<Row> = {}) => ({ id, name: id, ...fields }) as Row;
const linkedin_url = "https://www.linkedin.com/in/someone";

describe("contactFor", () => {
  it("never offers someone with no tie to the job", () => {
    const people = [row("advisor", { email: "a@acme.test" })];
    expect(contactFor({ primary_contact: null, people })).toBeNull();
  });

  it("prefers the picked person who can be written to", () => {
    const people = [
      row("stranger", { linkedin_url }),
      row("second", { contact_rank: 2, linkedin_url }),
      row("first", { contact_rank: 1 }),
    ];
    const choice = contactFor({ primary_contact: people[2], people });
    expect(choice?.person.id).toBe("second");
    expect(choice?.reachable).toBe(true);
  });

  it("names the best pick when none can be reached yet", () => {
    const people = [row("second", { contact_rank: 2 }), row("first", { contact_rank: 1 })];
    expect(contactFor({ primary_contact: null, people })).toEqual({
      person: people[1],
      reachable: false,
      wayIn: false,
    });
  });

  it("says when the pick is only a way in, unless the person chose them", () => {
    const people = [row("a", { contact_rank: 1, contact_fallback: true, linkedin_url })];
    expect(contactFor({ primary_contact: null, people })?.wayIn).toBe(true);
    expect(contactFor({ primary_contact: people[0], people })?.wayIn).toBe(false);
  });
});

describe("byPick", () => {
  it("puts picks first and keeps the rest in order", () => {
    const people = [{ id: 1 }, { id: 2 }, { id: 3, contact_rank: 1 }];
    expect(byPick(people).map((each) => each.id)).toEqual([3, 1, 2]);
  });
});
