import { describe, expect, it } from "vitest";

import { ApiError } from "@/lib/api-client/client";
import type { FounderReply } from "@/lib/api-client/founder-replies";

import { proofLines, replyError, replySubtitle, replyTitle } from "./reply";

const reply: FounderReply = {
  text: "Hi Maya,\n\nOne seat is $49 a month.",
  headline: "asks for a price",
  wants: [],
  greeting: "Hi Maya,",
  lines: [{ text: "One seat is $49 a month.", basis: "F3" }],
  basis: [],
};

describe("replyTitle", () => {
  it("says what they want, or that they answered", () => {
    expect(replyTitle("Maya", "asks for a price", false)).toBe("Maya asks for a price");
    expect(replyTitle("Maya", null, true)).toBe("Maya answered");
    expect(replyTitle("Maya", null, false)).toBe("Answer from Maya");
  });
});

describe("replySubtitle", () => {
  it("leaves out what is missing", () => {
    expect(replySubtitle("Head of Platform", "Acme", "Labs")).toBe(
      'Head of Platform, Acme. About "Labs"',
    );
    expect(replySubtitle(null, "Acme", null)).toBe("Acme");
  });
});

describe("proofLines", () => {
  it("drops the proof once the text is edited", () => {
    expect(proofLines(reply, reply.text)).toEqual(reply.lines);
    expect(proofLines(reply, `${reply.text} Thanks.`)).toBeNull();
  });
});

describe("replyError", () => {
  it("words the hourly limit plainly and keeps the API's message otherwise", () => {
    expect(replyError(new ApiError("slow down", 429))).toContain("this hour");
    expect(replyError(new ApiError("Fill in your product first.", 409))).toBe(
      "Fill in your product first.",
    );
  });
});
