/** What the link to a job says. Himalayas' terms ask us to name it wherever we show its jobs. */
export function postingLinkText(url: string | null | undefined): string {
  return url?.startsWith("https://himalayas.app/")
    ? "Open the posting on Himalayas"
    : "Open the posting";
}
