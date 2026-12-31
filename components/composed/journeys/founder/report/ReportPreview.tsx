import { Ic } from "@/components/ui/kit";
import { safeHref } from "@/lib/safe-href";
import type { SiteAnswer } from "@/lib/founder/site-report";

const BLOCK: Record<SiteAnswer["id"], string> = {
  what: "What you do",
  who: "Who it is for",
  price: "Price",
  customer: "Customers named",
};

/** What the read found, laid out like a page. It is not a picture of the site. */
export function ReportPreview({
  address,
  name,
  answers,
}: {
  address: string;
  name: string;
  answers: SiteAnswer[];
}) {
  let pin = 0;
  return (
    <section
      aria-label="What we read on your site"
      className="min-w-0 self-start overflow-hidden rounded-card border border-line bg-paper shadow-sm"
    >
      <div className="flex items-center justify-center gap-2 border-b border-line bg-mist px-3 py-2 text-sm text-ink-muted">
        <Ic n="globe" size="s" />
        <span className="truncate">{address}</span>
      </div>
      <div className="grid gap-3 p-4">
        {name ? <p className="break-words text-lg font-sans-semibold text-ink">{name}</p> : null}
        {answers.map((answer) => {
          const href = safeHref(answer.url);
          if (!answer.value) pin += 1;
          return (
            <div
              key={answer.id}
              className={`rounded-card border px-3 py-2.5 text-sm ${
                answer.value ? "border-line" : "border-dashed border-accent bg-accent-subtle/40"
              }`}
            >
              <p className="flex items-center gap-2 text-xs text-ink-muted">
                {answer.value ? null : (
                  <span className="grid h-5 w-5 place-items-center rounded-full border border-accent text-accent">
                    {pin}
                  </span>
                )}
                {BLOCK[answer.id]}
              </p>
              <p className="mt-1 line-clamp-4 break-words text-ink">
                {answer.value ?? "We did not find this on your site."}
              </p>
              {href ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-xs text-accent underline underline-offset-4"
                >
                  See the page
                </a>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
