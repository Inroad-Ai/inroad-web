import { describe, expect, it } from "vitest";

import { findsPeople, navFor, type NavItem } from "./config";

type Journey = Parameters<typeof navFor>[0];

const items = (journey: Journey): NavItem[] => navFor(journey).flatMap((group) => group.items);
const labels = (journey: Journey) => items(journey).map((i) => i.label);
const onItems = (journey: Journey, path: string, query = "") =>
  items(journey)
    .filter((i) => i.match(path, new URLSearchParams(query)))
    .map((i) => i.label);
const pipeline = (journey: Journey) => navFor(journey)[1]?.items.map((i) => i.label);

describe("navFor", () => {
  it("lists the founder menu in order", () => {
    expect(pipeline("founder")).toEqual([
      "Companies",
      "People",
      "Emails",
      "Deals",
      "Campaigns",
      "Website report",
      "Competitors",
      "Investors",
    ]);
  });

  it("lists the job seeker menu in order", () => {
    expect(pipeline("job_seeker")).toEqual([
      "Jobs",
      "Notes",
      "Applications",
      "Your resume",
      "What jobs ask for",
      "People",
    ]);
  });

  it("has no founder entry left without a page", () => {
    expect(items("founder").filter((i) => i.soon)).toEqual([]);
  });

  it("links History for founders and Reports for founders and job seekers", () => {
    expect(labels("founder")).toEqual(expect.arrayContaining(["History", "Reports"]));
    expect(items("founder").find((i) => i.label === "Reports")?.href).toBe("/reports");
    expect(labels("job_seeker")).toEqual(expect.arrayContaining(["Notifications", "Reports"]));
    for (const journey of ["meet_people", "explore", "general"] as const) {
      expect(labels(journey)).not.toContain("Notifications");
    }
    for (const journey of ["explore", "general"] as const) {
      expect(labels(journey)).not.toContain("Reports");
    }
  });

  it("lists the meet people menu in order", () => {
    expect(labels("meet_people").filter((label) => label !== "Ask Introlee")).toEqual([
      "Home",
      "People",
      "Messages",
      "Conversations",
      "How you are connected",
      "Your introduction",
      "Live work",
      "Reports",
      "How we choose",
      "How we write",
      "What Introlee knows",
      "Connections",
    ]);
  });

  it("marks one item on each meet people page", () => {
    expect(onItems("meet_people", "/conversations/p1/before")).toEqual(["Conversations"]);
    expect(onItems("meet_people", "/connections")).toEqual(["How you are connected"]);
    expect(onItems("meet_people", "/integrations")).toEqual(["Connections"]);
    expect(onItems("meet_people", "/contacts")).toEqual(["People"]);
    expect(onItems("meet_people", "/compare")).toEqual(["People"]);
  });

  it("links How we write for founders and meet people only", () => {
    for (const journey of ["job_seeker", "explore", "general"] as const) {
      expect(labels(journey)).not.toContain("How we write");
    }
  });

  it("keeps competitors out of Companies", () => {
    expect(onItems("founder", "/companies/competitors")).toEqual(["Competitors"]);
    expect(onItems("founder", "/companies/abc")).toEqual(["Companies"]);
  });

  it("gives explore its own areas", () => {
    expect(pipeline("explore")).toEqual(["Discover", "Saved", "People", "Learn", "Messages"]);
  });

  it("files the industry map under Discover and the people pages under People", () => {
    expect(onItems("explore", "/explore/map")).toEqual(["Discover"]);
    expect(onItems("explore", "/explore/climate-tech/people")).toEqual(["People"]);
    expect(onItems("explore", "/explore/primer")).toEqual(["Learn"]);
    expect(onItems("explore", "/saved")).toEqual(["Saved"]);
  });

  it("gives a general pipeline its research page and no rules page", () => {
    expect(pipeline("general")).toEqual(["Discover", "Messages"]);
    expect(onItems("general", "/goal")).toEqual(["Discover"]);
    expect(labels("general")).not.toContain("How we choose");
  });
});

describe("findsPeople", () => {
  it("is true where a people search finds who to write to", () => {
    const all = ["job_seeker", "founder", "explore", "meet_people", "general"] as const;
    expect(all.filter(findsPeople)).toEqual(["meet_people", "general"]);
    expect(findsPeople(undefined)).toBe(false);
  });
});
