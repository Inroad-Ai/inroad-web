import { Avatar } from "@/components/ui/Avatar";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Ic } from "@/components/ui/kit";
import type { PreviewPerson, Weights } from "@/lib/api-client/meet-people";
import { moveOf, ruleRows, scoreWords, type Move } from "@/lib/data/choosing-reasons";

const TONE: Record<Move["way"], BadgeTone> = { up: "success", down: "warning", same: "neutral" };

/** One person in the preview: their place, how they moved and why. Opens to every rule. */
export function MoveRow({
  person,
  reason,
  weights,
  changed,
  open,
  onToggle,
}: {
  person: PreviewPerson;
  reason: string;
  weights: Weights;
  changed: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  const move = moveOf(person);
  const rules = ruleRows(person, weights);
  const panel = `why-${person.person_id}`;
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? panel : undefined}
        disabled={!rules.length}
        onClick={onToggle}
        className="flex min-h-11 w-full items-start gap-3 rounded-md py-2.5 text-left text-sm"
      >
        <span className="w-5 shrink-0 pt-0.5 tabular-nums text-ink-muted">{person.after}</span>
        <Avatar name={person.name} size="sm" />
        <span className="min-w-0 flex-1">
          <span className="flex min-h-6 items-center gap-2">
            <span className="min-w-0 flex-1 truncate font-sans-semibold text-ink">
              {person.name}
            </span>
            {changed ? <Badge tone={TONE[move.way]}>{move.text}</Badge> : null}
            {rules.length ? (
              <span className={`text-ink-muted ${open ? "rotate-180" : ""}`}>
                <Ic n="chevd" size="s" />
              </span>
            ) : null}
          </span>
          {reason ? <span className="block text-ink-muted">{reason}</span> : null}
        </span>
      </button>
      {open ? (
        <div id={panel} className="mb-3 rounded-md bg-surface-raised p-3 text-sm">
          <p className="text-ink">{scoreWords(person)}</p>
          <ul className="mt-2 divide-y divide-line">
            {rules.map((rule) => (
              <li key={rule.key} className="flex items-start justify-between gap-3 py-2">
                <span className="min-w-0 text-ink">{rule.fact}</span>
                <span className="shrink-0 text-right">
                  <span className="block text-xs text-ink-muted">{rule.counts}</span>
                  {rule.effect ? (
                    <span
                      className={`block ${rule.effect === "up" ? "text-success" : "text-warning"}`}
                    >
                      {rule.effect === "up" ? "Raises their score" : "Lowers their score"}
                    </span>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </li>
  );
}
