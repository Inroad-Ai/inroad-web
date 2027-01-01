import { describe, expect, it } from "vitest";

import { aboutFromLanding, knownPipeline, pipelineName, usesResume } from "./landing";

describe("aboutFromLanding", () => {
  it("keeps a sentence", () => {
    expect(aboutFromLanding("  I build booking software  ")).toBe("I build booking software");
  });

  it("drops a bare web address, which is the product's", () => {
    expect(aboutFromLanding("example.com")).toBe("");
    expect(aboutFromLanding("https://www.example.com/pricing")).toBe("");
  });

  it("keeps a sentence that mentions a site", () => {
    expect(aboutFromLanding("I run example.com for tutors")).toBe("I run example.com for tutors");
  });
});

describe("knownPipeline", () => {
  const live = (id: string) => id !== "general";

  it("is the home page choice when setup can start it", () => {
    expect(knownPipeline("founder", live)).toBe("founder");
  });

  it("is nothing without a choice or for a pipeline that is off", () => {
    expect(knownPipeline(null, live)).toBeNull();
    expect(knownPipeline("general", live)).toBeNull();
  });
});

describe("pipelineName", () => {
  it("names the pipeline as its card does", () => {
    expect(pipelineName("founder")).toBe("Find customers");
    expect(pipelineName("job_seeker")).toBe("Find a job");
  });
});

describe("usesResume", () => {
  it("is false only for Find customers and Explore", () => {
    expect(usesResume("founder")).toBe(false);
    expect(usesResume("explore")).toBe(false);
    expect(usesResume("job_seeker")).toBe(true);
    expect(usesResume("meet_people")).toBe(true);
    expect(usesResume(null)).toBe(true);
  });
});
