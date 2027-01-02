/** Wording for the search by name. */

/** Says what leaves Introlee before the person presses the button. */
export function sendsLine(sends: string[]): string {
  const [name, detail] = sends;
  if (!name) return "";
  const what = detail ? `your name (${name}) and ${detail}` : `your name (${name})`;
  return `This sends ${what} to Tavily, a web search service, which may keep it and use it to improve its service. Your email address is not sent.`;
}

/** The site a page is on, as people say it: "shows.example". */
export function siteOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}
