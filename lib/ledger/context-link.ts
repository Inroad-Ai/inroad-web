import { readAddress } from "./own-site";

/** "https://www.shop.example/prices/" becomes "shop.example/prices". Null when it is no address. */
export function readLink(typed: string): string | null {
  const text = typed.trim();
  if (/\s/.test(text) || !readAddress(text)) return null;
  return text
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/\/+$/, "");
}

const FILE = /^[^/]+\.(pdf|docx?|txt|csv|xlsx?|png|jpe?g|md)$/i;

/** The first link among the things a question is about. The name of a file is no link. */
export const linkIn = (about: string): string | undefined =>
  about.split(", ").find((entry) => !FILE.test(entry) && readLink(entry) === entry);
