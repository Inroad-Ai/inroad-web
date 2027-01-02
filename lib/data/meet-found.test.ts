import { describe, expect, it } from "vitest";

import type { MeetPerson } from "@/lib/api-client/meet-people";

import { fromLive, fromSaved, sitesNaming } from "./meet-found";

const live = {
  name: "Ada Example",
  id: null,
  line: "Founder, Wardlight",
  sourceUrl: "https://conf.example/speakers",
  fit: 90,
  shared: "You both live in Leeds",
  openToTalk: true,
};

describe("fromLive", () => {
  it("shows no result for someone still being checked", () => {
    expect(fromLive({ ...live, checked: false })).toMatchObject({
      checking: true,
      band: null,
      why: null,
    });
    expect(fromLive({ ...live, checked: true })).toMatchObject({
      checking: false,
      band: "strong",
      why: "You both live in Leeds",
    });
  });
});

describe("fromSaved", () => {
  const saved = (extra: Record<string, unknown>) =>
    fromSaved({ id: "1", name: "Ada", title: "Founder", ...extra } as unknown as MeetPerson);

  it("never says the same thing twice", () => {
    const common_ground = [{ text: "You both live in Leeds" }];
    expect(saved({ why: "Sold a health company.", common_ground })).toMatchObject({
      why: "Sold a health company.",
      reason: "You both live in Leeds",
    });
    expect(saved({ common_ground })).toMatchObject({
      why: "You both live in Leeds",
      reason: null,
    });
    expect(saved({ common_ground, open_to_talk: { quote: "" } }).reason).toBe("Open to talk");
  });

  it("leaves out what is not known", () => {
    expect(saved({ place: "Leeds, UK" }).line).toBe("Founder · Leeds, UK");
    expect(saved({})).toMatchObject({ line: "Founder", band: null, source: null });
  });
});

describe("sitesNaming", () => {
  it("counts people, not pages, and puts the site that names most first", () => {
    const sites = sitesNaming([
      ["https://one.example/a", "https://www.one.example/b"],
      ["https://two.example/x"],
      ["https://two.example/y"],
    ]);
    expect(sites.map(({ host, people }) => [host, people])).toEqual([
      ["two.example", 2],
      ["one.example", 1],
    ]);
  });
});
