import { describe, expect, it } from "vitest";

import { messageWords } from "./words";

describe("messageWords", () => {
  it("founder says Emails", () => {
    expect(messageWords("founder")).toEqual({ title: "Emails", one: "email" });
  });

  it("job says Notes", () => {
    expect(messageWords("job_seeker")).toEqual({ title: "Notes", one: "note" });
  });

  it("others say Messages", () => {
    expect(messageWords("meet_people").title).toBe("Messages");
    expect(messageWords("explore").title).toBe("Messages");
  });
});
