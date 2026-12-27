/** First tab stop on every page: jumps past the header to the page's `<main id="main-content">`. */
export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only rounded-sm bg-ink px-4 py-2 text-sm font-sans-semibold text-on-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
    >
      Skip to main content
    </a>
  );
}
