import { describe, expect, it } from "vitest";

import type { MeetPerson } from "@/lib/api-client/meet-people";

import { conversationFilters, conversationRows } from "./conversation-list";

const person = (name: string, extra: Partial<MeetPerson> = {}): MeetPerson => ({
  id: name,
  name,
  stage: "new",
  is_new: false,
  has_draft: false,
  conversation: "none",
  ...extra,
});

const people = [
  person("Ada Example", { conversation: "answered", org: "Kite" }),
  person("Ben Example", { conversation: "sent", org: "Birch" }),
  person("Cleo Example", { conversation: "written" }),
  person("Dov Example"),
];
const all = { q: "", stage: "" as const, mine: false };
const names = (filters: Parameters<typeof conversationRows>[1]) =>
  conversationRows(people, filters).map((row) => row.person.name.split(" ")[0]);

describe("conversationRows", () => {
  it("lists everyone being written to, in stage order", () => {
    expect(names(all)).toEqual(["Cleo", "Ben", "Ada"]);
  });

  it("narrows by words, by stage and by whose turn it is", () => {
    expect(names({ ...all, q: "kite" })).toEqual(["Ada"]);
    expect(names({ ...all, stage: "sent" })).toEqual(["Ben"]);
    expect(names({ ...all, mine: true })).toEqual(["Cleo", "Ada"]);
    expect(names({ q: "ben", stage: "", mine: true })).toEqual([]);
  });
});

describe("conversationFilters", () => {
  it("reads the address and drops a stage that does not exist", () => {
    const read = (query: string) => conversationFilters(new URLSearchParams(query));
    expect(read("q=ada&stage=sent&turn=yours")).toEqual({ q: "ada", stage: "sent", mine: true });
    expect(read("stage=nowhere&turn=x")).toEqual(all);
  });
});
