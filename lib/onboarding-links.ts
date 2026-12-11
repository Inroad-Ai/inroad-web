import type { PrefillRow } from "@/lib/api-client/pending-paths";

/** Works out which kind of link a pasted address is. */
export function detectLink(raw: string): { key: PrefillRow["key"]; value: string } | null {
  const value = raw.trim();
  if (!value) return null;
  const host = value
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "");
  if (host.startsWith("github.com/")) return { key: "github", value };
  if (host.startsWith("linkedin.com/")) return { key: "linkedin", value };
  if (host.startsWith("youtube.com/") || host.startsWith("youtu.be/"))
    return { key: "youtube", value };
  if (host.startsWith("x.com/") || host.startsWith("twitter.com/")) return { key: "x", value };
  if (host.startsWith("threads.net/") || host.startsWith("threads.com/"))
    return { key: "threads", value };
  return host.includes(".") ? { key: "website", value } : null;
}
