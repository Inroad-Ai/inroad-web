import { Badge, type BadgeTone } from "@/components/ui/Badge";
import type { FounderCustomer } from "@/lib/api-client/client";
import { ANSWER_LABEL, type CheckAnswer } from "@/lib/founder/fit";

const TONE: Record<CheckAnswer, BadgeTone> = { pass: "success", fail: "rose", unknown: "neutral" };

/** Each of the founder's rules as a question with its answer in a word, and why. */
export function CheckList({ customer }: { customer: FounderCustomer }) {
  const checks = customer.checks ?? [];
  if (!checks.length) {
    return <p className="text-sm text-ink-muted">You have no rules. Add some in How we choose.</p>;
  }
  return (
    <ul className="divide-y divide-line">
      {checks.map((check) => (
        <li
          key={check.id}
          className="flex items-start justify-between gap-3 py-2.5 text-sm first:pt-0"
        >
          <div className="min-w-0">
            <p className="text-ink">{check.label}</p>
            <p className="break-words text-xs text-ink-muted">{check.reason}</p>
          </div>
          <Badge tone={TONE[check.result]}>{ANSWER_LABEL[check.result]}</Badge>
        </li>
      ))}
    </ul>
  );
}
