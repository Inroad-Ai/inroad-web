import { describe, expect, it } from "vitest";

import {
  customersSummary,
  describeKeys,
  exploreSummary,
  filledFrom,
  jobSummary,
  joinList,
  lookedLine,
  lookedSources,
  meetSummary,
  placesText,
  resumeCounts,
  rowSourceLabel,
  wordsSummary,
} from "./summary";

const job = (over: Partial<Parameters<typeof jobSummary>[0]> = {}) => ({
  titles: ["Backend Engineer"],
  work: [] as Parameters<typeof jobSummary>[0]["work"],
  home: "Karachi",
  regions: [] as Parameters<typeof jobSummary>[0]["regions"],
  hasResume: false,
  ...over,
});

describe("lists", () => {
  it("joins with commas and a last word", () => {
    expect(joinList([])).toBe("");
    expect(joinList(["a"])).toBe("a");
    expect(joinList(["a", "b"], "or")).toBe("a or b");
    expect(joinList(["a", "b", "c"])).toBe("a, b and c");
  });

  it("shortens long place lists", () => {
    expect(placesText(["A", "B"])).toBe("A or B");
    expect(placesText(["A", "B", "C", "D", "E"])).toBe("A, B, C and 2 more");
  });
});

describe("wordsSummary", () => {
  it("marks each answer once written", () => {
    const empty = wordsSummary({ about: "", goal: "" });
    expect(empty.effects.map((e) => e.on)).toEqual([false, false]);
    const done = wordsSummary({ about: "I build apps", goal: "a job" });
    expect(done.effects.map((e) => e.on)).toEqual([true, true]);
  });

  it("names the pipeline picked on the home page instead of asking for a goal", () => {
    const known = wordsSummary({ about: "", goal: "", known: "Find customers" });
    expect(known.line).toBe("Find customers comes next");
    expect(known.effects.map((e) => e.label)).toEqual(["About you", "Your pipeline"]);
    expect(known.effects[1]).toMatchObject({
      text: "Find customers, picked on the home page",
      on: true,
    });
  });
});

describe("jobSummary", () => {
  it("asks for a title when there is none", () => {
    expect(jobSummary(job({ titles: [] })).line).toBe("Pick a job title to start the search");
  });

  it("builds the line from titles, way of working and moving", () => {
    expect(jobSummary(job()).line).toBe("Backend Engineer jobs");
    expect(
      jobSummary(job({ work: ["remote", "onsite", "relocation"], regions: ["uae", "europe"] }))
        .line,
    ).toBe("Backend Engineer jobs, remote or in Karachi or moving to UAE or Europe");
    expect(jobSummary(job({ work: ["remote", "relocation"] })).line).toBe(
      "Backend Engineer jobs, remote, open to moving",
    );
    expect(jobSummary(job({ titles: ["A", "B"], work: ["hybrid"], home: "" })).line).toBe(
      "A and B jobs, in your city",
    );
  });

  it("lists what each answer changes", () => {
    const filled = jobSummary(
      job({ work: ["remote", "onsite", "relocation"], regions: ["uae"], hasResume: true }),
    ).effects;
    expect(filled.map((e) => e.text)).toEqual([
      "We search Backend Engineer",
      "Jobs that are remote, on-site or open to relocation",
      "On-site and hybrid near Karachi",
      "Also searching UAE",
      "Skills and past jobs shape search and fit",
    ]);
    const empty = jobSummary(job({ work: [] })).effects;
    expect(empty.map((e) => e.text)).toEqual([
      "We search Backend Engineer",
      "Any way of working",
      "Used for on-site and hybrid jobs",
      "Only where you are",
      "Without it we search on the title alone",
    ]);
    expect(jobSummary(job({ work: ["relocation"] })).effects[3].text).toBe(
      "Choose where you would move",
    );
  });
});

describe("meetSummary", () => {
  it("builds the line", () => {
    const base = { who: "Founders in fintech", why: "", places: [], hasResume: false };
    expect(meetSummary(base).line).toBe("Founders in fintech, anywhere");
    expect(
      meetSummary({ ...base, places: ["Karachi", "UAE"], why: "Learn how they hire" }).line,
    ).toBe("Founders in fintech in Karachi or UAE, to learn how they hire");
  });

  it("lists the effects", () => {
    const filled = meetSummary({
      who: "Designers",
      why: "Get feedback",
      places: ["Lahore"],
      hasResume: true,
    });
    expect(filled.effects.map((e) => e.text)).toEqual([
      "We search for Designers",
      "Each person is checked for: get feedback",
      "People in Lahore rank higher",
      "Shared employers and schools are pointed out",
    ]);
    const empty = meetSummary({ who: "Designers", why: "", places: [], hasResume: false });
    expect(empty.effects.map((e) => e.text).slice(1)).toEqual([
      "Without it we rank on role and field only",
      "Anywhere",
      "Optional: finds what you share",
    ]);
  });
});

describe("customersSummary", () => {
  it("names buyers without a website, and the places", () => {
    const answers = {
      website: "",
      oneLiner: "Retries for shops",
      buyers: ["Online shops", "Subscription apps"],
      places: ["Pakistan"],
    };
    expect(customersSummary(answers).line).toBe("Online shops and Subscription apps in Pakistan");
    expect(customersSummary(answers).effects[1].text).toBe(
      "We search for online shops and subscription apps",
    );
    const site = customersSummary({ ...answers, website: "example.com", places: [] });
    expect(site.line).toBe("Companies that need it, anywhere");
    expect(site.effects[0].text).toBe("We read example.com");
  });
});

describe("exploreSummary", () => {
  it("fills in the industry", () => {
    expect(exploreSummary("").line).toBe("Pick an industry to see what you get");
    expect(exploreSummary("Payments").effects.map((e) => e.text)).toEqual([
      "The companies in Payments",
      "Who works in Payments",
      "What is moving in Payments",
    ]);
  });
});

describe("where we looked", () => {
  const github = { source: "public" as const, source_name: "Your GitHub profile" };
  const rows = [
    { key: "location" as const, value: "Karachi", ...github },
    { key: "github" as const, value: "sam-example", ...github },
    { key: "website" as const, value: "sam.example", ...github },
    {
      key: "company" as const,
      value: "Northwind Labs",
      source: "public" as const,
      source_name: "Your company's website",
    },
    { key: "role" as const, value: "Engineer", source: "told" as const, source_name: null },
  ];

  it("describes what each source returned", () => {
    expect(describeKeys(["location", "github", "website"])).toBe("Location and 2 links");
    expect(describeKeys(["company"])).toBe("Where you work");
    expect(lookedSources(rows, null)).toEqual([
      { label: "Your company website", found: "Where you work" },
      { label: "GitHub", found: "Location and 2 links" },
    ]);
  });

  it("adds the resume", () => {
    const resume = { skills: ["Go"], work_history: [{}, {}], projects: [{}] };
    expect(resumeCounts(resume)).toBe("2 jobs, 1 skill, 1 project");
    const looked = lookedSources(rows, resume);
    expect(looked[looked.length - 1]).toEqual({
      label: "Your resume",
      found: "2 jobs, 1 skill, 1 project",
    });
    expect(lookedLine(looked)).toBe("2 public places and your resume");
    expect(lookedLine([])).toBe("Nothing public turned up");
  });

  it("labels a fact's source", () => {
    expect(rowSourceLabel(github)).toBe("GitHub");
    expect(rowSourceLabel({ source: "told", source_name: null })).toBe("You told us");
    expect(rowSourceLabel({ source: "public", source_name: "Your resume" })).toBe("Your resume");
    expect(rowSourceLabel({ source: "public", source_name: "Somewhere" })).toBe("Public page");
    expect(filledFrom({ ...github })).toBe("your GitHub profile");
    expect(filledFrom({ source: "told", source_name: null })).toBeNull();
  });
});
