import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/DataTable";
import { TextLink } from "@/components/ui/TextLink";
import type { SiteCheck } from "@/lib/founder/reports-api";

const COLUMNS = [
  { key: "page", label: "Page" },
  { key: "words", label: "Words", plain: true },
  { key: "speed", label: "Opened in", plain: true },
  { key: "ai", label: "AI assistants", plain: true },
];

const pathOf = (url: string) => {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
};

/** Every page that was opened, and what was measured on each. */
export function ReportPages({ pages }: { pages: NonNullable<SiteCheck["pages"]> }) {
  if (!pages.length) return null;
  return (
    <section aria-labelledby="report-pages">
      <h2 id="report-pages" className="mb-3 text-lg font-sans-semibold text-ink">
        {`${pages.length} ${pages.length === 1 ? "page" : "pages"} we opened`}
      </h2>
      <DataTable
        columns={COLUMNS}
        rows={pages.map((page) => ({
          id: page.url,
          cells: {
            page: (
              <div className="min-w-0">
                <p className="line-clamp-1 font-sans-semibold text-ink">
                  {page.title || pathOf(page.url)}
                </p>
                <p className="break-all text-xs">
                  <TextLink href={page.url} external>
                    {pathOf(page.url)}
                  </TextLink>
                </p>
              </div>
            ),
            words: <span className="tabular-nums">{page.words ?? "Not read"}</span>,
            speed: (
              <span className="whitespace-nowrap tabular-nums">
                {page.seconds === null || page.seconds === undefined
                  ? "Not measured"
                  : page.seconds < 0.1
                    ? "Under 0.1 seconds"
                    : `${page.seconds.toFixed(1)} seconds`}
              </span>
            ),
            ai: page.readable ? (
              <Badge tone="success">Can read it</Badge>
            ) : (
              <Badge tone="warning">{page.problem ?? "Cannot read it"}</Badge>
            ),
          },
        }))}
      />
    </section>
  );
}
