export type PdfBlock =
  | { kind: "title" | "heading" | "text" | "small" | "quote"; text: string }
  | { kind: "bars"; bars: { name: string; value: number }[] };

const PAGE = { width: 595, height: 842, margin: 56 };
const LOOK = {
  title: { size: 20, bold: true, grey: 0.09, before: 4, after: 8 },
  heading: { size: 12, bold: true, grey: 0.09, before: 14, after: 3 },
  text: { size: 11, bold: false, grey: 0.15, before: 0, after: 5 },
  small: { size: 9.5, bold: false, grey: 0.4, before: 0, after: 4 },
  quote: { size: 11.5, bold: false, grey: 0.25, before: 8, after: 4 },
} as const;

const DIGITS = Array.from({ length: 10 }, () => 556);
const WIDTHS = [
  278,
  278,
  355,
  556,
  556,
  889,
  667,
  191,
  333,
  333,
  389,
  584,
  278,
  333,
  278,
  278,
  ...DIGITS,
  278,
  278,
  584,
  584,
  584,
  556,
  1015,
  667,
  667,
  722,
  722,
  667,
  611,
  778,
  722,
  278,
  500,
  667,
  556,
  833,
  722,
  778,
  667,
  778,
  722,
  667,
  611,
  722,
  667,
  944,
  667,
  667,
  611,
  278,
  278,
  278,
  469,
  556,
  333,
  556,
  556,
  500,
  556,
  556,
  278,
  556,
  556,
  222,
  222,
  500,
  222,
  833,
  556,
  556,
  556,
  556,
  333,
  500,
  278,
  556,
  500,
  722,
  500,
  500,
  500,
  334,
  260,
  334,
  584,
];
const SPECIAL: Record<string, number> = { "‘": 0x91, "’": 0x92, "“": 0x93, "”": 0x94, "•": 0x95 };

const byteOf = (letter: string) => {
  const code = SPECIAL[letter] ?? letter.charCodeAt(0);
  return code < 256 ? code : 63;
};
const encode = (text: string) =>
  [...text]
    .map((letter) => String.fromCharCode(byteOf(letter)))
    .join("")
    .replace(/[\\()]/g, "\\$&");

const widthOf = (text: string, size: number, bold: boolean) =>
  ([...text].reduce((sum, letter) => sum + (WIDTHS[letter.charCodeAt(0) - 32] ?? 556), 0) *
    size *
    (bold ? 1.07 : 1)) /
  1000;

export function wrapText(text: string, width: number, size: number, bold = false): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const longer = line ? `${line} ${word}` : word;
    if (line && widthOf(longer, size, bold) > width) {
      lines.push(line);
      line = word;
    } else line = longer;
  }
  return line ? [...lines, line] : lines;
}

function drawPages(blocks: PdfBlock[]): string[] {
  const pages: string[] = [];
  const inner = PAGE.width - PAGE.margin * 2;
  let content = "";
  let y = PAGE.height - PAGE.margin;
  const room = (needed: number) => {
    if (y - needed > PAGE.margin) return;
    pages.push(content);
    content = "";
    y = PAGE.height - PAGE.margin;
  };
  const write = (text: string, x: number, size: number, bold: boolean, grey: number) => {
    content += `BT ${grey} g /${bold ? "F2" : "F1"} ${size} Tf ${x} ${y.toFixed(1)} Td (${encode(text)}) Tj ET\n`;
  };
  for (const block of blocks) {
    if (block.kind === "bars") {
      const top = Math.max(1, ...block.bars.map((bar) => bar.value));
      for (const bar of block.bars) {
        room(18);
        y -= 16;
        write(bar.name, PAGE.margin, 10, false, 0.15);
        const length = Math.max(2, (bar.value / top) * 240);
        content += `0.15 0.39 0.92 rg ${PAGE.margin + 150} ${(y - 1).toFixed(1)} ${length.toFixed(1)} 9 re f\n`;
        write(String(bar.value), PAGE.margin + 158 + length, 10, true, 0.09);
      }
      y -= 8;
      continue;
    }
    const look = LOOK[block.kind];
    const indent = block.kind === "quote" ? 14 : 0;
    const height = look.size * 1.42;
    y -= look.before;
    for (const line of wrapText(block.text, inner - indent, look.size, look.bold)) {
      room(height);
      y -= height;
      write(line, PAGE.margin + indent, look.size, look.bold, look.grey);
    }
    y -= look.after;
  }
  return [...pages, content];
}

/** A small, real PDF with headings, text and bars. Uses the fonts every reader already has. */
export function makePdf(title: string, blocks: PdfBlock[]): Uint8Array {
  const pages = drawPages(blocks);
  const font = (name: string) =>
    `<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`;
  const pageIds = pages.map((_, index) => 6 + index * 2);
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`,
    font("Helvetica"),
    font("Helvetica-Bold"),
    `<< /Title (${encode(title)}) /Creator (InRoad) >>`,
    ...pages.flatMap((content, index) => [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE.width} ${PAGE.height}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${7 + index * 2} 0 R >>`,
      `<< /Length ${content.length} >>\nstream\n${content}endstream`,
    ]),
  ];
  let file = "%PDF-1.4\n";
  const offsets = objects.map((object, index) => {
    const at = file.length;
    file += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return at;
  });
  const start = file.length;
  const table = offsets.map((at) => `${String(at).padStart(10, "0")} 00000 n \n`).join("");
  file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${table}`;
  file += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${start}\n%%EOF\n`;
  return Uint8Array.from(file, (letter) => letter.charCodeAt(0));
}
