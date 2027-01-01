/** What a page that broke or does not exist says, the same inside the app and outside it. */

export const PAGE_BROKE = {
  title: "This page hit an error",
  body: "Anything you already saved is still there. Reload to try again.",
};

export const PAGE_MISSING = {
  title: "We can't find that page",
  body: "The address may be mistyped, or the page may have moved.",
};

/** For someone who writes to us about it. */
export const errorReference = (digest: string | undefined): string | null =>
  digest ? `Reference: ${digest}` : null;
