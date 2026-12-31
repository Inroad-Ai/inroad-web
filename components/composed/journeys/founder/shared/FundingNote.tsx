import { TextLink } from "@/components/ui/TextLink";
import type { FounderCustomer } from "@/lib/api-client/client";
import { webLink } from "@/lib/founder/customers";
import { fundingLine, reportedOn } from "@/lib/founder/facts";

/** The newest round a report names, linked to that report. */
export function FundingNote({ customer }: { customer: FounderCustomer }) {
  const line = fundingLine(customer);
  if (!line || !customer.funding) return null;
  const link = webLink(customer.funding.url);
  const date = reportedOn(customer.funding.reported_on);
  return (
    <p className="mt-1 text-xs text-ink-muted">
      {link ? (
        <TextLink href={link} external>
          {line}
        </TextLink>
      ) : (
        line
      )}
      {date ? `, reported ${date}` : null}
    </p>
  );
}
