import { describe, expect, it } from "vitest";

import { matchActions, quickActions } from "./actions-list";
import { chatStore } from "./chat";
import { briefStore } from "./own-brief";
import { changesStore } from "./own-changes";
import { resumeStore } from "./own-resume";
import { searchEverything } from "./search-index";
import { around, markHits, rank } from "./search-rank";
import type { PipelineKey } from "./types";
import { workStore } from "./work";

const search = (pipeline: PipelineKey, word: string) =>
  searchEverything(
    pipeline,
    {
      work: workStore(pipeline).get(),
      chats: chatStore(pipeline).get().chats,
      changes: changesStore.get(),
      resume: resumeStore.get(),
      brief: briefStore.get(),
      city: "Karachi",
    },
    word,
  );

describe("ranking", () => {
  it("puts the start of a name first, then a word in it, then the text", () => {
    const start = rank("will", "Willow Air", "");
    const word = rank("air", "Willow Air", "");
    const text = rank("chat", "Willow Air", "Customers complain about chat");
    expect(start).toBeGreaterThan(word);
    expect(word).toBeGreaterThan(text);
    expect(text).toBeGreaterThan(0);
  });
  it("needs every word, and forgives an s at the end", () => {
    expect(rank("willow bank", "Willow Air", "")).toBe(0);
    expect(rank("schools", "Pinegrove School", "")).toBeGreaterThan(0);
  });
  it("marks hits without losing a letter", () => {
    const parts = markHits("Hiring four people to read chats", "chat");
    expect(parts.map((part) => part.text).join("")).toBe("Hiring four people to read chats");
    expect(parts.filter((part) => part.hit)).toEqual([{ text: "chat", hit: true }]);
    expect(markHits("a (b", "(")).toEqual([{ text: "a (b", hit: false }]);
  });
  it("shows the words around a hit", () => {
    const text = around(
      "I saw that your live chat now has an AI agent and it answers at night",
      "chat",
    );
    expect(text).toContain("chat");
    expect(text).toMatch(/\.\.\.$/);
  });
});

describe("search everything", () => {
  it.each([
    ["find", "chat", "Companies"],
    ["job", "test", "Jobs"],
    ["meet", "data", "People"],
    ["map", "price", "Companies"],
  ] as const)("%s finds %s in several places", (pipeline, word, first) => {
    const groups = search(pipeline, word);
    expect(groups[0]?.title).toBe(first);
    expect(groups.length).toBeGreaterThan(2);
    groups.forEach((group) => {
      expect(group.rows.length).toBeLessThanOrEqual(3);
      expect(group.total).toBeGreaterThanOrEqual(group.rows.length);
    });
  });
  it("finds a page by its name, and nothing for nonsense", () => {
    expect(search("find", "tasks")[0]?.title).toBe("Pages");
    expect(search("find", "zzqx")).toEqual([]);
    expect(search("find", "  ")).toEqual([]);
  });
});

describe("quick actions", () => {
  const changes = changesStore.get();
  it.each(["find", "job", "meet", "map"] as const)("%s has three groups", (pipeline) => {
    const work = workStore(pipeline).get();
    const groups = quickActions(pipeline, work, changes);
    expect(groups.map((group) => group.title)).toEqual(["Do now", "Start something", "Go to"]);
    groups.forEach((group) => expect(group.actions).toHaveLength(3));
  });
  it("drops what is already done", () => {
    const work = { ...workStore("find").get(), replySent: "Sent", messages: [] };
    expect(quickActions("find", work, changes)[0]?.actions.map((action) => action.name)).toEqual([
      "Prepare the call with Ada Moreno",
    ]);
  });
  it("filters by the start of words and by other names", () => {
    const work = workStore("find").get();
    const names = (typed: string) =>
      matchActions("find", work, changes, typed).flatMap((group) =>
        group.actions.map((action) => action.name),
      );
    expect(names("pri")).toContain("Answer Priya Raman");
    expect(names("password")).toEqual(["Settings"]);
    expect(names("tour")).toEqual(["Show me around"]);
    expect(names("zzz")).toEqual([]);
  });
});
