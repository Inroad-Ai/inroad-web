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
    expect(greeting({ ...base, lookup: "down" }).title).toContain("slower than usual");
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
