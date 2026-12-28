import { TextLink } from "@/components/ui/TextLink";
import type { JobPeople } from "@/lib/data/job-people";
import { nobodyLine, searchingLine, wayHref } from "@/lib/jobs/people-search";
import { safeHref } from "@/lib/safe-href";

/** Where the search for someone to write to is, or the other ways in when it found nobody. */
export function PeopleSearchResult({ search, company }: { search: JobPeople; company: string }) {
  const { run, searching, problem } = search;
  if (problem) {
    return (
      <p role="alert" className="text-sm text-error">
        {problem}
      </p>
    );
  }
  if (searching) {
    return (
      <p role="status" className="text-sm text-ink">
        {searchingLine(run)}
      </p>
    );
  }
  if (!run) return null;
  const ways = (run.ways ?? []).flatMap((way) => {
    const target = wayHref(way);
    const href = way.kind === "email" ? target : safeHref(target);
    return href ? [{ ...way, href }] : [];
  });
  return (
    <div role="status" className="grid gap-1 text-sm text-ink-muted">
      <p className="text-ink">{nobodyLine(run, company)}</p>
      {ways.length > 0 ? (
        <p className="flex flex-wrap gap-x-3 gap-y-1">
          <span>Other ways in:</span>
          {ways.map((way) => (
            <TextLink key={way.kind} href={way.href} external={way.kind !== "email"}>
              {way.kind === "email" ? way.value : way.label}
            </TextLink>
          ))}
        </p>
      ) : null}
    </div>
  );
}
