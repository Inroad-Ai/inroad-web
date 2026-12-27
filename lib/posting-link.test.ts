import { describe, expect, it } from "vitest";

import { postingLinkText } from "./posting-link";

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
