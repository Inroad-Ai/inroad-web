import { describe, expect, it } from "vitest";

import { parseInline, parseRichText } from "./rich-text";

describe("parseRichText", () => {
  it("splits paragraphs and bullet lists", () => {
    expect(parseRichText("**Who**\nThe partners.\n\n- One\n- Two\n\nEnd.")).toEqual([
      { kind: "paragraph", lines: ["**Who**", "The partners."] },
      { kind: "list", items: ["One", "Two"] },
      { kind: "paragraph", lines: ["End."] },
    ]);
  });
});

describe("parseRichText headings and quotes", () => {
  it("reads # headings and > quoted lines instead of showing the marks", () => {
    expect(parseRichText("### Approach\n- One\n\n> Hi Ahmed,\n>\n> Thanks.")).toEqual([
      { kind: "heading", text: "Approach" },
      { kind: "list", items: ["One"] },
      { kind: "quote", lines: ["Hi Ahmed,", "", "Thanks."] },
    ]);
  });
});

describe("parseInline", () => {
  it("reads bold and http(s) links, and leaves anything else as text", () => {
    expect(parseInline("Write to **Ali** on [LinkedIn](https://linkedin.com/in/ali) now")).toEqual([
      { kind: "text", text: "Write to " },
      { kind: "bold", text: "Ali" },
      { kind: "text", text: " on " },
      { kind: "link", text: "LinkedIn", href: "https://linkedin.com/in/ali" },
      { kind: "text", text: " now" },
    ]);
  });

  it("reads *names* and `names` without showing the marks, and leaves a sum alone", () => {
    expect(parseInline("From *cafe-lease.pdf* and `my_sales.csv`")).toEqual([
      { kind: "text", text: "From " },
      { kind: "italic", text: "cafe-lease.pdf" },
      { kind: "text", text: " and " },
      { kind: "text", text: "my_sales.csv" },
    ]);
    for (const sum of ["2 * 3 * 4", "2*3*4"])
      expect(parseInline(sum)).toEqual([{ kind: "text", text: sum }]);
    expect(parseInline("*(see **Leaving early**)*")).toContainEqual({
      kind: "bold",
      text: "Leaving early",
    });
  });

  it("never turns a non-web link into a link", () => {
    expect(parseInline("[click](javascript:alert(1))")).toEqual([
      { kind: "text", text: "[click](javascript:alert(1))" },
    ]);
  });
});
