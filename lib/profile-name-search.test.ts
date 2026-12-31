import { describe, expect, it } from "vitest";

import { sendsLine, siteOf } from "./profile-name-search";

describe("sendsLine", () => {
  it("names everything that is sent and who receives it", () => {
    expect(sendsLine(["Ada Lovelace", "Engines"])).toBe(
      "This sends your name (Ada Lovelace) and Engines to Tavily, a web search service, which may keep it and use it to improve its service. Your email address is not sent.",
    );
  });

  it("says nothing when nothing would be sent", () => {
    expect(sendsLine([])).toBe("");
  });
});

describe("siteOf", () => {
  it("shows the site without www, and nothing for a broken address", () => {
    expect(siteOf("https://www.shows.example/ep/12")).toBe("shows.example");
    expect(siteOf("not an address")).toBe("");
  });
});
