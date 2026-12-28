import { TextLink } from "@/components/ui/TextLink";
import type { LookupProblem } from "@/lib/outreach/lookup-problem";
import { linkedInSearch } from "@/lib/outreach/reachable";

/** What came of an email lookup, with the way forward beside it. */
export function LookupNote({
  problem,
  name,
  company,
  search = true,
}: {
  problem: LookupProblem;
  name: string;
  company?: string | null;
  /** Off where a LinkedIn link is already on screen. */
  search?: boolean;
}) {
  return (
    <span role="status" className="text-sm text-ink-muted">
      {problem.text}
      {problem.connect ? (
        <>
          {" "}
          <TextLink href="/integrations">Connect Hunter or Apollo</TextLink>
        </>
      ) : null}
      {search ? (
        <>
          {" "}
          <TextLink href={linkedInSearch(name, company)} external>
            Search LinkedIn
          </TextLink>
        </>
      ) : null}
    </span>
  );
}
