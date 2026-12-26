import { describe, expect, it } from "vitest";

import { docx } from "./docx";

const textOf = (bytes: Uint8Array) => new TextDecoder().decode(bytes);

describe("docx", () => {
  it("is a zip holding the three parts Word needs", () => {
    const bytes = docx(["Hello"]);
    expect([...bytes.slice(0, 4)]).toEqual([0x50, 0x4b, 0x03, 0x04]);
    const view = new DataView(bytes.buffer, bytes.length - 22);
    expect(view.getUint32(0, true)).toBe(0x06054b50);
    expect(view.getUint16(10, true)).toBe(3);
    for (const part of ["[Content_Types].xml", "_rels/.rels", "word/document.xml"]) {
      expect(textOf(bytes)).toContain(part);
    }
  });

  it("writes one paragraph per line and keeps markup as text", () => {
    const xml = textOf(docx(["Skills: C++ & <Go>\u0007", "", "one\ntwo"]));
    expect(xml).toContain("Skills: C++ &amp; &lt;Go&gt;</w:t>");
    expect(xml.match(/<w:p>/g)).toHaveLength(4);
  });
});
