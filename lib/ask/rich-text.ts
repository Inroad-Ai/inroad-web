/** The small part of markdown Ask Introlee's answers use: paragraphs, "- "
 * bullet lists, # headings, > quotes, **bold**, *italic*, `names` and [text](https://...) links. Parsed to data and
 * rendered as React elements, never as HTML, so nothing in an answer runs. */

export type Block =
  | { kind: "paragraph"; lines: string[] }
  | { kind: "list"; items: string[] }
  | { kind: "heading"; text: string }
  | { kind: "quote"; lines: string[] };

export type Inline =
  | { kind: "text"; text: string }
  | { kind: "bold"; text: string }
  | { kind: "italic"; text: string }
  | { kind: "link"; text: string; href: string };

const BULLET = /^\s*[-*•]\s+/;
const HEADING = /^#{1,6}\s+/;
const QUOTE = /^>\s?/;

export function parseRichText(source: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of source.split("\n")) {
    const line = raw.trimEnd();
    const last = blocks[blocks.length - 1];
    if (!line.trim()) {
      blocks.push({ kind: "paragraph", lines: [] });
    } else if (HEADING.test(line)) {
      blocks.push({ kind: "heading", text: line.replace(HEADING, "") });
    } else if (QUOTE.test(line)) {
      const text = line.replace(QUOTE, "");
      if (last?.kind === "quote") last.lines.push(text);
      else blocks.push({ kind: "quote", lines: [text] });
    } else if (BULLET.test(line)) {
      const item = line.replace(BULLET, "");
      if (last?.kind === "list") last.items.push(item);
      else blocks.push({ kind: "list", items: [item] });
    } else if (last?.kind === "paragraph") {
      last.lines.push(line);
    } else {
      blocks.push({ kind: "paragraph", lines: [line] });
    }
  }
  return blocks.filter((b) =>
    b.kind === "list" ? b.items.length : b.kind === "heading" ? b.text : b.lines.length,
  );
}

const TOKEN =
  /\*\*([^*]+)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(?<![\w*])\*(?=\S)([^*]*[^*\s])\*(?!\*)|`([^`]+)`/g;

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  let at = 0;
  for (const match of text.matchAll(TOKEN)) {
    const index = match.index ?? 0;
    if (index > at) out.push({ kind: "text", text: text.slice(at, index) });
    if (match[1] !== undefined) out.push({ kind: "bold", text: match[1] });
    else if (match[4] !== undefined) out.push({ kind: "italic", text: match[4] });
    else if (match[5] !== undefined) out.push({ kind: "text", text: match[5] });
    else out.push({ kind: "link", text: match[2], href: match[3] });
    at = index + match[0].length;
  }
  if (at < text.length) out.push({ kind: "text", text: text.slice(at) });
  return out;
}
