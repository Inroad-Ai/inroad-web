import { Badge, type BadgeTone } from "@/components/ui/Badge";
import type { FounderCustomer } from "@/lib/api-client/client";
import { TextLink } from "@/components/ui/TextLink";
import { domainOf, webLink } from "@/lib/founder/customers";
import { ANSWER_LABEL, askInstead, type CheckAnswer } from "@/lib/founder/fit";

const TONE: Record<CheckAnswer, BadgeTone> = { pass: "success", fail: "rose", unknown: "teal" };

/** Each of the founder's rules with its answer in a word, and why. A rule their website does not
 * answer says what to ask or where to look. */
export function CheckList({ customer }: { customer: FounderCustomer }) {
  const checks = customer.checks ?? [];
  const site = webLink(customer.url);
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
            {check.result === "unknown" ? (
              <p className="flex flex-wrap items-center gap-x-2 text-xs text-ink-muted">
                {askInstead(check)}
                {site ? (
                  <TextLink href={site} external>
                    {`Open ${domainOf(customer)}`}
                  </TextLink>
                ) : null}
              </p>
            ) : (
              <p className="break-words text-xs text-ink-muted">
                {check.reason}
                {webLink(check.url) ? (
                  <>
                    {" "}
                    <TextLink href={webLink(check.url) ?? ""} external>
                      See the page
                    </TextLink>
                  </>
                ) : null}
              </p>
            )}
          </div>
          <Badge tone={TONE[check.result]}>{ANSWER_LABEL[check.result]}</Badge>
        </li>
      ))}
    </ul>
  );
}
