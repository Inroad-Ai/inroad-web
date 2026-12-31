"use client";

import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderContact } from "@/lib/api-client/client";
import { waysToReach } from "@/lib/founder/customers";
import type { GmailState } from "@/lib/founder/outreach";

import { SocialLinks } from "../shared/SocialLinks";
import { ReachTo } from "./ReachTo";

/** In place of the letter while there is no address: nothing is written until it can be sent. */
export function NoAddressYet({
  contact,
  goalId,
  gmail,
}: {
  contact: FounderContact;
  goalId: string;
  gmail: GmailState;
}) {
  const { customer } = contact;
  const other = waysToReach(customer).filter((way) => !way.href.startsWith("mailto:"));
  const links = customer.contact.person?.links;
  return (
    <div className="grid grid-cols-1 gap-4">
      <ReachTo contact={contact} goalId={goalId} gmail={gmail} />
      <Panel title="We write the email once there is an address" tone="soft">
        <p className="text-sm text-ink-muted">
          Nothing is written before that, so no work is wasted on an email that cannot be sent.
        </p>
        {other.length || links?.length ? (
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink">
            Other ways in:
            {other.map((way) => (
              <TextLink key={way.href} href={way.href} external={way.href.startsWith("http")}>
                {way.text}
              </TextLink>
            ))}
            <SocialLinks links={links} name={contact.name} />
          </p>
        ) : null}
      </Panel>
    </div>
  );
}
