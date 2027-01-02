/** The address to count a page view under: no query and no fragment, because the sign-in and
 * recovery links carry their one-time codes there. */
export function pageAddress(url: string): string {
  return url.split(/[?#]/, 1)[0];
}
