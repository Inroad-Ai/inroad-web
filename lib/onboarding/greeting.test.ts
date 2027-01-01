import { describe, expect, it } from "vitest";

import { greeting, headline, jobsOldestFirst } from "./greeting";

describe("greeting", () => {
  const base = { firstName: "Sam", jobs: [] };

  it("titles each lookup state", () => {
    expect(greeting({ ...base, lookup: "loading" }).title).toBe("Nice to meet you, Sam.");
    expect(greeting({ ...base, lookup: "found" })).toEqual({
      title: "There you are, Sam.",
      subtitle: "This is what is public about you. Fix anything that is wrong.",
    });
    expect(greeting({ ...base, lookup: "thin" }).title).toBe("There you are, Sam.");
    expect(greeting({ ...base, lookup: "nothing" }).title).toBe("A fresh page, Sam.");
    expect(greeting({ ...base, lookup: "down" })).toEqual({
      title: "Nice to meet you, Sam.",
      subtitle:
        "The lookup is slower than usual and did not finish. Tell us about yourself and carry on.",
    });
    expect(greeting({ ...base, lookup: "thin", facts: 0 }).subtitle).toBe(
      "We found your name and nothing else public. Add anything you want us to know.",
    );
    expect(greeting({ ...base, lookup: "thin", facts: 2 }).subtitle).toContain("what is public");
  });

  it("says what the lookup reads, before and after", () => {
    const loading = greeting({ ...base, lookup: "loading" }).subtitle;
    expect(loading).toContain("a company website, GitHub and Gravatar");
    expect(loading).toContain("you can skip it");
    const nothing = greeting({ ...base, lookup: "nothing" }).subtitle;
    expect(nothing).toContain("a company website, GitHub and Gravatar");
    expect(nothing).toContain("found none");
  });

  it("does not say what a skipped lookup found", () => {
    const skipped = greeting({ ...base, lookup: "nothing", skipped: true }).subtitle;
    expect(skipped).toBe(
      "You skipped the lookup. Add your name, and a line or a link if you like.",
    );
  });

  it("drops the name when there is no first name", () => {
    expect(greeting({ firstName: " ", jobs: [], lookup: "found" }).title).toBe("There you are.");
  });

  it("tells the path from a resume with two or more jobs", () => {
    const jobs = [
      { company: "Northwind Labs", start_date: "2022-03" },
      { company: "Harbor Health", start_date: "2019-01" },
    ];
    expect(greeting({ ...base, lookup: "nothing", jobs })).toEqual({
      title: "That is quite a path, Sam.",
      subtitle: "From Harbor Health to Northwind Labs. Let us find what comes next.",
    });
  });

  it("does not tell a path from one company", () => {
    const jobs = [{ company: "Northwind Labs" }, { company: "Northwind Labs" }];
    expect(greeting({ ...base, lookup: "found", jobs }).title).toBe("There you are, Sam.");
  });
});

describe("jobsOldestFirst", () => {
  it("sorts by start date when every date reads", () => {
    const jobs = [
      { company: "B", start_date: "Jan 2021" },
      { company: "A", start_date: "2018-06" },
      { company: "C", start_date: "2018-09" },
    ];
    expect(jobsOldestFirst(jobs).map((j) => j.company)).toEqual(["A", "C", "B"]);
  });

  it("reverses the resume order when a date does not read", () => {
    const jobs = [{ company: "New" }, { company: "Old", start_date: "2015" }];
    expect(jobsOldestFirst(jobs).map((j) => j.company)).toEqual(["Old", "New"]);
  });
});

describe("headline", () => {
  it("joins role, company and location", () => {
    const rows = [
      { key: "role" as const, value: "Backend Engineer" },
      { key: "company" as const, value: "Northwind Labs" },
      { key: "location" as const, value: "Karachi" },
    ];
    expect(headline(rows)).toBe("Backend Engineer at Northwind Labs, Karachi");
    expect(headline(rows.slice(1))).toBe("Northwind Labs, Karachi");
    expect(headline([])).toBe("");
  });
});
