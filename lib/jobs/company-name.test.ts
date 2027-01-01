import { describe, expect, it } from "vitest";

import { jobCompanyName, readCompanyName } from "./company-name";

const named = (domain: string, homepage_title: string | null) =>
  jobCompanyName({ domain, homepage_title });

describe("jobCompanyName", () => {
  it("uses the web address when the title is only a slogan", () => {
    expect(named("kope.example", "Your AI platform for Productization")).toBe("Kope");
    expect(named("north-field.example", "Software that runs your warehouse")).toBe("North field");
  });

  it("keeps a title that names the company", () => {
    expect(named("acme.example", "Acme | Tools for builders")).toBe("Acme");
    expect(named("getacme.example", "Acme")).toBe("Acme");
    expect(named("ii.example", "Interactive Investor")).toBe("Interactive Investor");
    expect(named("nbt.example", "North Bank Trading")).toBe("North Bank Trading");
  });

  it("keeps a short title that does not look like the address", () => {
    expect(named("abc.example", "Lettershop")).toBe("Lettershop");
  });

  it("reads the web address when the title is too long to be a name", () => {
    expect(named("stone-bridge.example", "Stone Bridge Analytics and Insight Partnership")).toBe(
      "Stone bridge",
    );
  });

  it("keeps the address as it is when there is no title", () => {
    expect(named("acme.example", null)).toBe("acme.example");
    expect(named("acme.example", "Home")).toBe("acme.example");
  });
});

describe("readCompanyName", () => {
  const row = { domain: "kope.example", homepage_title: "Your AI platform for Productization" };

  it("keeps the name the company's own pages state", () => {
    expect(readCompanyName("KOPE", row)).toBe("KOPE");
  });

  it("replaces a slogan taken from the title", () => {
    expect(readCompanyName("Your AI platform for Productization", row)).toBe("Kope");
  });
});
