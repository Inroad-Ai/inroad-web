import { describe, expect, it } from "vitest";

import type { Connections } from "@/lib/api-client/meet-people";

import {
  askText,
  connectionRows,
  countOfPeople,
  drawingOf,
  drawnIds,
  filterConnections,
  inCommon,
  NOTHING_SHARED,
  sharedPeople,
} from "./connections-view";

const person = (id: string) => ({
  person_id: id,
  name: `Person ${id}`,
  title: null,
  org: null,
  text: "Shares something",
  yours: "",
  theirs: "",
});

const connections: Connections = {
  groups: [
    { kind: "same_school", label: "Same school", people: [person("a"), person("b")] },
    {
      kind: "same_place",
      label: "Same place",
      people: [person("a"), person("c"), person("d")],
    },
  ],
  paths: [],
  none: [],
};

describe("sharedPeople", () => {
  it("lists each person once, with their first group, best ranked first", () => {
    const people = sharedPeople(connections, ["d", "a"]);
    expect(people.map((p) => `${p.person_id}:${p.group}`)).toEqual([
      "d:same_place",
      "a:same_school",
      "b:same_school",
      "c:same_place",
    ]);
  });
});

describe("drawingOf", () => {
  const people = sharedPeople(connections, []);

  it("draws the best ranked and keeps the rest aside", () => {
    const drawing = drawingOf(connections, people, null, 2);
    expect(drawing.groups).toEqual([
      { kind: "same_school", label: "Same school", people: ["a", "b"] },
    ]);
    expect(drawing.hidden.map((p) => p.person_id)).toEqual(["c", "d"]);
  });

  it("draws the chosen person even when ranked lower", () => {
    const drawing = drawingOf(connections, people, "d", 2);
    expect(drawing.groups.flatMap((g) => g.people)).toEqual(["a", "d"]);
    expect(drawing.hidden.map((p) => p.person_id)).toEqual(["b", "c"]);
  });
});

describe("paths", () => {
  const path = (via: string, to: string) => ({
    via_person_id: via,
    via_name: via,
    to_person_id: to,
    to_name: to,
    text: "On the same event page",
    source_url: "https://example.com/event",
  });
  const people = sharedPeople(connections, []);

  it("draws someone with nothing in common off the person who leads to them", () => {
    const drawing = drawingOf({ ...connections, paths: [path("b", "x")] }, people, null);
    expect(drawing.reached).toEqual([{ id: "x", via: "b" }]);
    expect(drawing.groups.some((g) => g.label === "You met")).toBe(false);
    expect(drawnIds(drawing)).toContain("x");
  });

  it("puts who she met under You met when nothing is shared with them either", () => {
    const drawing = drawingOf({ ...connections, paths: [path("v", "x")] }, people, null);
    expect(drawing.groups.at(-1)).toEqual({ kind: "met", label: "You met", people: ["v"] });
    expect(drawing.reached).toEqual([{ id: "x", via: "v" }]);
  });

  it("keeps the whole drawing to the limit and the start of each path in it", () => {
    const drawing = drawingOf({ ...connections, paths: [path("d", "x")] }, people, null, 3);
    expect(drawnIds(drawing).sort()).toEqual(["a", "d", "x"]);
  });
});

describe("words", () => {
  it("counts each kind, most common first", () => {
    expect(inCommon(connections)).toEqual([
      { label: "Same place", count: 3 },
      { label: "Same school", count: 2 },
    ]);
    expect(countOfPeople(1)).toBe("1 person");
  });

  it("asks for an introduction without claiming they know each other", () => {
    const text = askText("Hana Yousaf", "Mei Tanaka");
    expect(text.startsWith("Hi Hana,")).toBe(true);
    expect(text).toContain("on the same event page. If you know them");
  });
});

describe("connectionRows", () => {
  const some: Connections = {
    ...connections,
    none: [{ person_id: "z", name: "Zoe Example", title: "Editor", org: "Kite" }],
  };
  const rows = connectionRows(some, sharedPeople(some, []));
  const ids = (query: string, group = "") =>
    filterConnections(rows, { query, group }).map((row) => row.id);

  it("lists everyone, those who share something first", () => {
    expect(rows.map((row) => row.id)).toEqual(["a", "b", "c", "d", "z"]);
    expect(rows[4]).toMatchObject({ line: "Editor, Kite", groups: [NOTHING_SHARED] });
  });

  it("finds by name, by role and by any kind of thing shared", () => {
    expect(ids("zoe")).toEqual(["z"]);
    expect(ids("kite")).toEqual(["z"]);
    expect(ids("", "same_place")).toEqual(["a", "c", "d"]);
    expect(ids("person", "same_school")).toEqual(["a", "b"]);
    expect(ids("", NOTHING_SHARED)).toEqual(["z"]);
  });
});
