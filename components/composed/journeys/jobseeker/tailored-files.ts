import { docx } from "@/lib/docx";

const WORD = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export function downloadWord(name: string, lines: string[]) {
  const url = URL.createObjectURL(new Blob([docx(lines)], { type: WORD }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

/** Opens the browser's print dialog on the lines alone, where "Save as PDF" is a printer. */
export function printLines(title: string, lines: string[]) {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;width:0;height:0;border:0";
  document.body.appendChild(frame);
  const view = frame.contentWindow;
  if (!view) return frame.remove();
  view.document.title = title;
  const body = view.document.createElement("pre");
  body.style.cssText = "font:12pt/1.6 sans-serif;white-space:pre-wrap";
  body.textContent = lines.join("\n");
  view.document.body.appendChild(body);
  view.addEventListener("afterprint", () => frame.remove());
  view.focus();
  view.print();
}
