import { describe, expect, it } from "vitest";

import { mergeForm } from "./profile-merge";

const loaded = {
  headline: "",
  company: "Acme",
  skills: ["Python", "PHP"],
  projects: [{ name: "Notes", description: "Old" }],
};

describe("mergeForm", () => {
  it("takes the server's values where nothing was typed", () => {
    const server = { ...loaded, headline: "Founder", skills: ["Python"] };
    expect(mergeForm(loaded, loaded, server)).toEqual(server);
  });

  it("keeps what is being typed over what changed elsewhere", () => {
    const typed = { ...loaded, headline: "Builder" };
    const server = { ...loaded, headline: "Founder", company: "Ledger" };
    expect(mergeForm(loaded, typed, server)).toMatchObject({
      headline: "Builder",
      company: "Ledger",
    });
  });

  it("keeps both an unsaved entry and one added elsewhere", () => {
    const typed = { ...loaded, skills: ["Python", "PHP", "Go"] };
    const server = { ...loaded, skills: ["Python", "PHP", "Rust"] };
    expect(mergeForm(loaded, typed, server).skills).toEqual(["Python", "PHP", "Go", "Rust"]);
  });

  it("drops an entry removed elsewhere and keeps an edited one", () => {
    const typed = {
      ...loaded,
      projects: [{ name: "Notes", description: "Mine" }],
      skills: ["PHP"],
    };
    const server = { ...loaded, skills: ["Python"] };
    const merged = mergeForm(loaded, typed, server);
    expect(merged.skills).toEqual([]);
    expect(merged.projects).toEqual([{ name: "Notes", description: "Mine" }]);
  });

  it("does not add a second copy of an entry both sides changed", () => {
    const typed = { ...loaded, projects: [{ name: "Notes", description: "Mine" }] };
    const server = { ...loaded, projects: [{ name: "notes", description: "Theirs" }] };
    expect(mergeForm(loaded, typed, server).projects).toEqual(typed.projects);
  });
});
