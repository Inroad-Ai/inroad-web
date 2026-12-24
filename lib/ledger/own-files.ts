import { makePdf } from "./own-pdf";
import type { PdfBlock } from "./own-pdf";

function download(name: string, parts: BlobPart[], type: string): void {
  const url = URL.createObjectURL(new Blob(parts, { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const downloadText = (name: string, text: string) =>
  download(name, [text], "text/plain;charset=utf-8");

export const downloadPdf = (name: string, title: string, blocks: PdfBlock[]) =>
  download(name, [makePdf(title, blocks)], "application/pdf");

/** Copies text. Browsers that block the clipboard still get the older way. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const box = document.createElement("textarea");
    box.value = text;
    box.style.position = "fixed";
    box.style.opacity = "0";
    document.body.append(box);
    box.select();
    const copied = document.execCommand("copy");
    box.remove();
    return copied;
  }
}
