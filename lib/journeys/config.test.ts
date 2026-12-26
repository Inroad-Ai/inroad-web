import { describe, expect, it } from "vitest";

import { navFor, type NavItem } from "./config";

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
      "Emails",
      "People",
      "Your product",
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

  it("shows Notifications and Reports only to job seekers", () => {
    expect(labels("job_seeker")).toEqual(expect.arrayContaining(["Notifications", "Reports"]));
    for (const journey of ["founder", "meet_people", "explore", "general"] as const) {
      expect(labels(journey)).not.toContain("Notifications");
      expect(labels(journey)).not.toContain("Reports");
    }
  });

  it("marks Conversations and not People for status in_touch", () => {
    expect(onItems("meet_people", "/contacts", "status=in_touch")).toEqual(["Conversations"]);
    expect(onItems("meet_people", "/contacts")).toEqual(["People"]);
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
