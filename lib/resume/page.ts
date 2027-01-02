import type { ResumeDocument } from "./document";
import type { ResumeTemplate } from "./templates";

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const text = (lines: string[]) =>
  lines.length > 1
    ? `<ul>${lines.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>`
    : lines.map((line) => `<p>${escapeHtml(line)}</p>`).join("");

/** The resume as one page of HTML: what is shown, and what is saved as a PDF. */
export function resumePage(resume: ResumeDocument, t: ResumeTemplate, title: string): string {
  const align = t.centered ? "center" : "left";
  // With no page margin the browser has no room to print its own date and address, so the
  // margin above and below each page comes from the table's repeated head and foot.
  const css = `
@page{margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{background:#fff;color:#111;font:${t.size}pt/1.3 "${t.font}",${t.fallback};overflow-wrap:anywhere}
table{width:100%;border-collapse:collapse}
td{padding:0 ${t.margin}in}
thead td,tfoot td{height:${t.margin}in}
h1{font-size:${t.nameSize}pt;line-height:1.2;text-align:${align}}
.contact{margin-top:2pt;text-align:${align}}
h2{margin:${t.headingGap}pt 0 3pt;font-size:${t.headingSize}pt;text-transform:uppercase;break-after:avoid${t.ruled ? ";border-bottom:.75pt solid #111" : ""}}
.entry{margin-top:${t.entryGap}pt}
.line{display:flex;justify-content:space-between;gap:12pt;break-after:avoid}
.line span:last-child{flex:none}
ul{padding-left:14pt}
li,p{margin-top:1pt;orphans:2;widows:2}
@media screen and (max-width:600px){td{padding:0 20px}thead td,tfoot td{height:20px}}`;
  const sections = resume.sections
    .map(
      (section) =>
        `<h2>${escapeHtml(section.title)}</h2>${text(section.lines)}${section.entries
          .map(
            (e) =>
              `<div class="entry"><div class="line"><span><b>${escapeHtml(e.title)}</b>${e.place ? `, ${escapeHtml(e.place)}` : ""}</span>${e.dates ? `<span>${escapeHtml(e.dates)}</span>` : ""}</div>${text(e.lines)}</div>`,
          )
          .join("")}`,
    )
    .join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>${css}</style></head><body><table><thead><tr><td></td></tr></thead><tbody><tr><td><h1>${escapeHtml(resume.name)}</h1><p class="contact">${escapeHtml(resume.contact.join("  |  "))}</p>${sections}</td></tr></tbody><tfoot><tr><td></td></tr></tfoot></table></body></html>`;
}
