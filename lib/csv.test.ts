import { describe, expect, it } from "vitest";

import { toCsv } from "./csv";

describe("toCsv", () => {
  it("quotes every cell and doubles the quotes inside", () => {
    expect(
      toCsv([
        ["Name", "Says"],
        ["Alpha, Inc", 'a "b"'],
      ]),
    ).toBe('"Name","Says"\r\n"Alpha, Inc","a ""b"""');
  });
  it("leaves a missing value empty, never 0", () => {
    expect(toCsv([[null, undefined, ""]])).toBe('"","",""');
  });
  it("marks text that a spreadsheet would run as a formula", () => {
    expect(toCsv([["=1+1", " @cmd", "+4", "-4"]])).toBe('"\'=1+1","\' @cmd","\'+4","\'-4"');
  });
});
