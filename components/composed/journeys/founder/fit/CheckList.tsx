import type { FounderCustomer } from "@/lib/api-client/client";
import { ANSWER_LABEL } from "@/lib/founder/fit";

import { Mark } from "./CheckMarks";

/** Each of the founder's checks with why it passed, failed or is not known. */
export function CheckList({ customer }: { customer: FounderCustomer }) {
  const checks = customer.checks ?? [];
  if (!checks.length) {
    return <p className="text-sm text-ink-muted">You have no checks. Add some in How we choose.</p>;
  }
  return (
    <ul className="divide-y divide-line">
      {checks.map((check) => (
        <li key={check.id} className="flex gap-3 py-2 text-sm first:pt-0">
          <Mark answer={check.result} />
          <div className="min-w-0">
            <p className="text-ink">
              {check.label}
              <span className="sr-only">: {ANSWER_LABEL[check.result]}</span>
            </p>
            <p className="break-words text-xs text-ink-muted">{check.reason}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
