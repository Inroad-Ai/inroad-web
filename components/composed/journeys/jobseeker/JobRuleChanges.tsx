import { Panel } from "@/components/ui/Panel";
import type { RuleChange } from "@/lib/jobs/rules";

/** What the draft adds and takes away. */
export function JobRuleChanges({ changes }: { changes: RuleChange[] }) {
  return (
    <Panel title="What changes" tone={changes.length ? "accent" : undefined}>
      {changes.length === 0 ? (
        <p className="text-sm text-ink-muted">
          Change a role, how you want to work or a place, and what is different shows here before
          you use it.
        </p>
      ) : (
        <div className="grid gap-4 text-sm" role="status">
          {changes.map((change) => (
            <div key={change.id}>
              <p className="font-sans-semibold text-ink">{change.label}</p>
              <ul className="mt-1 grid gap-0.5">
                {change.added.map((value) => (
                  <li key={`added-${value}`} className="break-words text-ink">
                    Added: {value}
                  </li>
                ))}
                {change.removed.map((value) => (
                  <li key={`removed-${value}`} className="break-words text-ink-muted">
                    Taken away: {value}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="text-ink-muted">
            Your saved jobs are scored again with these, and your next search looks for them.
          </p>
        </div>
      )}
    </Panel>
  );
}
