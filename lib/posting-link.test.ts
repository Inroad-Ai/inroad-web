import { describe, expect, it } from "vitest";

import { applyLink, postingLinkText } from "./posting-link";

describe("postingLinkText", () => {
  it("names Himalayas when the job is shown with its link", () => {
    expect(
      postingLinkText("https://himalayas.app/companies/acme/jobs/engineer?utm_source=api"),
    ).toBe("Open the posting on Himalayas");
  });

  it.each(["https://jobs.lever.co/acme/1", "https://himalayas.app.evil.example/x", "nope", null])(
    "names no one else: %s",
    (url) => {
      expect(postingLinkText(url)).toBe("Open the posting");
    },
  );
});

describe("applyLink", () => {
  it.each([
    ["https://jobs.lever.co/acme/1", "Apply on their site"],
    ["https://himalayas.app/companies/acme/jobs/engineer", "Apply on Himalayas"],
    ["https://news.ycombinator.com/item?id=1", "See how to apply"],
  ])("says where it leads: %s", (href, label) => {
    expect(applyLink(href)).toEqual({ href, label });
  });

  it.each(["javascript:alert(1)", "nope", "", null])("offers nothing for %s", (url) => {
    expect(applyLink(url)).toBeNull();
  });
});
