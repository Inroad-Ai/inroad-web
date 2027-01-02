import { describe, expect, it } from "vitest";

import { aboutFromLanding, knownPipeline, meetStart, pipelineName, usesResume } from "./landing";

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

  it("keeps what was typed under Find customers", () => {
    expect(aboutFromLanding("Booking software for clinics", "founder")).toBe(
      "Booking software for clinics",
    );
  });

  it("drops a search for people, a job or a market, which is not about them", () => {
    const typed = "Design leads at developer tool companies";
    expect(aboutFromLanding(typed, "meet_people")).toBe("");
    expect(aboutFromLanding("Product designer in Berlin", "job_seeker")).toBe("");
    expect(aboutFromLanding("Climate tech", "explore")).toBe("");
  });
});

describe("meetStart", () => {
  const typed = "  Design leads at developer tool companies  ";

  it("fills who from what was typed under Meet people", () => {
    expect(meetStart({ why: "Learn" }, typed, "meet_people")).toEqual({
      why: "Learn",
      who: "Design leads at developer tool companies",
    });
  });

  it("keeps who they already said", () => {
    const intent = { who: "Founders in fintech" };
    expect(meetStart(intent, typed, "meet_people")).toBe(intent);
  });

  it("leaves the answers alone for another goal or nothing typed", () => {
    const intent = {};
    expect(meetStart(intent, typed, "founder")).toBe(intent);
    expect(meetStart(intent, typed, null)).toBe(intent);
    expect(meetStart(intent, "   ", "meet_people")).toBe(intent);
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
