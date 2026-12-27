import { describe, expect, it } from "vitest";

import { takeEvents } from "./sse";

describe("takeEvents", () => {
  it("gives whole events and keeps the unfinished one", () => {
    expect(takeEvents('data: {"a":1}\n\n: keep-alive\n\ndata: {"b"')).toEqual({
      events: ['{"a":1}'],
      rest: 'data: {"b"',
    });
  });

  it("reads Windows line endings", () => {
    expect(takeEvents("data: one\r\n\r\ndata: two\r\n\r\n")).toEqual({
      events: ["one", "two"],
      rest: "",
    });
  });
});
