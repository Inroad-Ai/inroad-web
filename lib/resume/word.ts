import { zip } from "@/lib/zip";

import type { ResumeDocument } from "./document";
import type { ResumeTemplate } from "./templates";

export const WORD_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const PKG = "http://schemas.openxmlformats.org/package/2006";
const OFFICE = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const WORD = "application/vnd.openxmlformats-officedocument.wordprocessingml";
/** Letter paper, in twentieths of a point. */
const PAGE = { width: 12240, height: 15840 };

const escapeXml = (text: string) =>
  text
    // Control characters other than tab are not allowed in XML at all.
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b-\u001f]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const run = (text: string, format = "") =>
  `<w:r>${format ? `<w:rPr>${format}</w:rPr>` : ""}<w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r>`;
const paragraph = (style: string, runs: string, format = "") =>
  `<w:p><w:pPr><w:pStyle w:val="${style}"/>${format}</w:pPr>${runs}</w:p>`;

function body(resume: ResumeDocument, textWidth: number): string {
  // On the line itself: some programs ignore a tab stop that only the style has.
  const dateStop = `<w:tabs><w:tab w:val="right" w:pos="${textWidth}"/></w:tabs>`;
  const text = (lines: string[]) =>
    lines.map((line) => paragraph(lines.length > 1 ? "ListBullet" : "Normal", run(line))).join("");
  const sections = resume.sections.map(
    (section) =>
      paragraph("Heading1", run(section.title)) +
      text(section.lines) +
      section.entries
        .map(
          (e) =>
            paragraph(
              "Entry",
              run(e.title, "<w:b/>") +
                (e.place ? run(`, ${e.place}`) : "") +
                (e.dates ? `<w:r><w:tab/></w:r>${run(e.dates)}` : ""),
              dateStop,
            ) + text(e.lines),
        )
        .join(""),
  );
  return [
    paragraph("Title", run(resume.name)),
    paragraph("Contact", run(resume.contact.join("  |  "))),
    ...sections,
  ].join("");
}

function styles(t: ResumeTemplate): string {
  const size = (points: number) => `<w:sz w:val="${Math.round(points * 2)}"/>`;
  const space = (before: number, after: number) =>
    `<w:spacing w:before="${before * 20}" w:after="${after * 20}"/>`;
  const align = t.centered ? '<w:jc w:val="center"/>' : "";
  const rule = t.ruled
    ? '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="auto"/></w:pBdr>'
    : "";
  const style = (id: string, name: string, paragraphFormat: string, runFormat = "") =>
    `<w:style w:type="paragraph" w:styleId="${id}"${id === "Normal" ? ' w:default="1"' : ""}><w:name w:val="${name}"/>${id === "Normal" ? "" : '<w:basedOn w:val="Normal"/>'}<w:pPr>${paragraphFormat}</w:pPr><w:rPr>${runFormat}</w:rPr></w:style>`;
  const font = `<w:rFonts w:ascii="${t.font}" w:hAnsi="${t.font}" w:cs="${t.font}"/>`;
  return [
    `${HEAD}<w:styles ${W}>`,
    style("Normal", "Normal", space(0, 1), `${font}${size(t.size)}`),
    style("Title", "Title", space(0, 2) + align, `<w:b/>${size(t.nameSize)}`),
    style("Contact", "Contact", space(0, 2) + align),
    style(
      "Heading1",
      "heading 1",
      `<w:keepNext/>${rule}${space(t.headingGap, 3)}<w:outlineLvl w:val="0"/>`,
      `<w:b/><w:caps/>${size(t.headingSize)}`,
    ),
    style("Entry", "Entry", `<w:keepNext/>${space(t.entryGap, 1)}`),
    style(
      "ListBullet",
      "List Bullet",
      `<w:numPr><w:numId w:val="1"/></w:numPr>${space(0, 1)}<w:ind w:left="360" w:hanging="220"/>`,
    ),
    "</w:styles>",
  ].join("");
}

const NUMBERING = `${HEAD}<w:numbering ${W}><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`;

export function resumeWord(resume: ResumeDocument, template: ResumeTemplate): Uint8Array {
  const margin = Math.round(template.margin * 1440);
  const part = (name: string, type: string) =>
    `<Override PartName="/word/${name}.xml" ContentType="${WORD}.${type}+xml"/>`;
  const link = (id: number, type: string, target: string) =>
    `<Relationship Id="rId${id}" Type="${OFFICE}/${type}" Target="${target}"/>`;
  return zip([
    [
      "[Content_Types].xml",
      `${HEAD}<Types xmlns="${PKG}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${part("document", "document.main")}${part("styles", "styles")}${part("numbering", "numbering")}</Types>`,
    ],
    [
      "_rels/.rels",
      `${HEAD}<Relationships xmlns="${PKG}/relationships">${link(1, "officeDocument", "word/document.xml")}</Relationships>`,
    ],
    [
      "word/_rels/document.xml.rels",
      `${HEAD}<Relationships xmlns="${PKG}/relationships">${link(1, "styles", "styles.xml")}${link(2, "numbering", "numbering.xml")}</Relationships>`,
    ],
    ["word/styles.xml", styles(template)],
    ["word/numbering.xml", NUMBERING],
    [
      "word/document.xml",
      `${HEAD}<w:document ${W}><w:body>${body(resume, PAGE.width - 2 * margin)}<w:sectPr><w:pgSz w:w="${PAGE.width}" w:h="${PAGE.height}"/><w:pgMar w:top="${margin}" w:right="${margin}" w:bottom="${margin}" w:left="${margin}" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`,
    ],
  ]);
}
