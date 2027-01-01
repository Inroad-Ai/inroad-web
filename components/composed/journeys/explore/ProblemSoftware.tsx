import { Claim } from "@/components/composed/workspace/Claim";
import { Badge } from "@/components/ui/Badge";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { ItemCard } from "@/components/ui/ItemCard";
import { Panel } from "@/components/ui/Panel";
import { Provenance } from "@/components/ui/Provenance";
import { TextLink } from "@/components/ui/TextLink";
import type { ExploreProblem, ExploreRole } from "@/lib/data/explore";
import { ago } from "@/lib/workspace/dates";

function Role({ role }: { role: ExploreRole }) {
  return (
    <ItemCard
      lead={<CompanyLogo logoUrl={null} seed={role.companyName} size="sm" />}
      title={role.title}
      sub={role.companyName}
      corner={<Badge>Software</Badge>}
      footer={
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {role.postingUrl ? (
            <TextLink href={role.postingUrl} external>
              Open posting
            </TextLink>
          ) : null}
          {role.companyHref ? (
            <TextLink href={role.companyHref} external>
              Company site
            </TextLink>
          ) : null}
          <Provenance kind="public" />
        </div>
      }
    >
      <p className="mt-2 text-xs text-ink-muted">Seen on its job board {ago(role.daysAgo)}</p>
    </ItemCard>
  );
}

/** Where software people fit in a problem, from the companies' own hiring posts. */
export function ProblemSoftware({ problem }: { problem: ExploreProblem }) {
  return (
    <Panel title="Where software people fit">
      {problem.softwareFit.length ? (
        <>
          <ul className="grid gap-2 text-sm text-ink">
            {problem.softwareFit.map((f) => (
              <li key={f.text}>
                <Claim claim={f} />
              </li>
            ))}
          </ul>
          {problem.softwareRoles.length ? (
            <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {problem.softwareRoles.map((r) => (
                <li key={`${r.companyName}-${r.title}`} className="min-w-0">
                  <Role role={r} />
                </li>
              ))}
            </ul>
          ) : null}
        </>
      ) : (
        <p className="text-sm text-ink-muted">
          No company here posted a software role in the last 90 days.
        </p>
      )}
      <p className="mt-3 text-xs text-ink-muted">
        From hiring posts on the companies&apos; own job boards.
      </p>
    </Panel>
  );
}
