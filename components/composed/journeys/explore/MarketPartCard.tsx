import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import type { ExplorePart } from "@/lib/data/explore";

import { UnknownFact } from "./UnknownFact";

const shown = (value: number | null) =>
  value === null ? <UnknownFact /> : value.toLocaleString("en-US");

function Big({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className="rounded-nest bg-surface-raised px-4 py-3">
      <dd className="text-xl font-sans-semibold tabular-nums text-ink">{value}</dd>
      <dt className="text-sm text-ink-muted">{label}</dt>
    </div>
  );
}

function Line({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-3 border-t border-line py-2.5 first:border-t-0">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="tabular-nums text-ink">{value}</dd>
    </div>
  );
}

/** What we counted in the part picked on the map. */
export function MarketPartCard({
  part,
  marketSlug,
  since,
}: {
  part: ExplorePart;
  marketSlug: string;
  since: number;
}) {
  return (
    <Panel title={part.name}>
      <dl className="grid grid-cols-2 gap-3">
        <Big value={shown(part.newCompanies)} label={`new since ${since}`} />
        <Big value={shown(part.companies)} label="companies in all" />
      </dl>
      <dl className="mt-3 text-sm">
        <Line label="Funding rounds, 12 months" value={shown(part.rounds12m)} />
        <Line label="Hiring posts, 90 days" value={shown(part.hiring90d)} />
        <Line label="Start year known" value={`${part.knownYear} of ${part.companies}`} />
      </dl>
      {part.companies > 0 ? (
        <Button
          href={`/explore/${marketSlug}/companies?part=${encodeURIComponent(part.name)}`}
          variant="primary"
          size="md"
          className="mt-3"
        >
          See these companies
        </Button>
      ) : null}
    </Panel>
  );
}
