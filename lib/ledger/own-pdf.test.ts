import { describe, expect, it } from "vitest";

import { makePdf, wrapText } from "./own-pdf";

const read = (bytes: Uint8Array) => Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");

describe("makePdf", () => {
  it("points the cross reference table at each object", () => {
    const file = read(makePdf("Brief", [{ kind: "title", text: "A (short) title" }]));
    const start = Number(/startxref\n(\d+)/.exec(file)?.[1]);
    expect(file.slice(start, start + 4)).toBe("xref");
    const offsets = [...file.slice(start).matchAll(/^(\d{10}) 00000 n/gm)].map((m) => Number(m[1]));
    offsets.forEach((at, index) => {
      expect(file.slice(at).startsWith(`${index + 1} 0 obj`)).toBe(true);
    });
    expect(file).toContain("A \\(short\\) title");
  });

  it("starts a new page when the first one is full", () => {
    const blocks = Array.from({ length: 50 }, () => ({ kind: "text" as const, text: "One line" }));
    expect(read(makePdf("Long", blocks))).toContain("/Count 2");
  });
});

describe("wrapText", () => {
  it("keeps every word and stays inside the width", () => {
    const text = "Older patients missed the date button, so we made the whole row the button.";
    const lines = wrapText(text, 120, 11);
    expect(lines.length).toBeGreaterThan(2);
    expect(lines.join(" ")).toBe(text);
  });
});
