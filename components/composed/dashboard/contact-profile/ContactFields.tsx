import { companyDisplayName } from "@/lib/company-brief";
import { contactSourceLabel } from "@/lib/contacts";
import { formatRelativeDays, formatTimestamp } from "@/lib/format";
import type { PersonDetail } from "@/lib/types";
import { DataField } from "@/components/ui/DataField";
import { TextLink } from "@/components/ui/TextLink";

import { ExternalLink } from "../company-report/ExternalLink";
import { EmailTrust } from "../people/EmailTrust";

function Missing({ children }: { children: string }) {
  return <span className="text-ink-faint">{children}</span>;
}

export function ContactFields({ detail }: { detail: PersonDetail }) {
  return (
    <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
      <DataField label="Company">
        <TextLink href={`/companies/${detail.company_id}`}>
          {companyDisplayName({
            domain: detail.company_domain,
            homepage_title: detail.company_homepage_title,
          })}
        </TextLink>
      </DataField>
      <DataField label="Email">
        {detail.email ? (
          <div className="flex flex-col gap-1.5">
            <TextLink href={`mailto:${detail.email}`} className="break-all">
              {detail.email}
            </TextLink>
            <EmailTrust person={detail} />
          </div>
        ) : (
          <Missing>No public email found</Missing>
        )}
      </DataField>
      <DataField label="LinkedIn">
        {detail.linkedin_url ? (
          <ExternalLink href={detail.linkedin_url}>View profile</ExternalLink>
        ) : (
          <Missing>Not found</Missing>
        )}
      </DataField>
      <DataField label="Found via">
        {detail.source_url ? (
          <ExternalLink href={detail.source_url}>{contactSourceLabel(detail.source)}</ExternalLink>
        ) : detail.source ? (
          contactSourceLabel(detail.source)
        ) : (
          <Missing>Unknown</Missing>
        )}
        {detail.first_found_at || detail.last_seen_at ? (
          <span className="mt-1 block text-xs text-ink-faint">
            {detail.first_found_at
              ? `First found ${formatRelativeDays(detail.first_found_at)}`
              : ""}
            {detail.first_found_at && detail.last_seen_at ? " · " : ""}
            {detail.last_seen_at ? `Last seen ${formatRelativeDays(detail.last_seen_at)}` : ""}
          </span>
        ) : null}
      </DataField>
      <DataField label="Contacted">
        {detail.contacted_at ? formatTimestamp(detail.contacted_at) : <Missing>Not yet</Missing>}
      </DataField>
    </dl>
  );
}
