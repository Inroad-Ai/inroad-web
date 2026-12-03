import { emailTrust } from "@/lib/email-trust";
import type { Person } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";

/** How far to trust a person's email: a status badge, then where it came from
 * and when it was last checked. Renders nothing for a person without an email. */
export function EmailTrust({
  person,
  className = "",
}: {
  person: Pick<
    Person,
    "email" | "email_status" | "email_confidence" | "email_provider" | "email_checked_at"
  >;
  className?: string;
}) {
  const trust = emailTrust(person);
  if (!trust) return null;

  return (
    <span className={`inline-flex flex-wrap items-center gap-x-2 gap-y-1 ${className}`}>
      <Badge tone={trust.tone} dot>
        {trust.label}
      </Badge>
      {trust.detail ? <span className="text-xs text-ink-faint">{trust.detail}</span> : null}
      <span className="sr-only">. {trust.meaning}</span>
    </span>
  );
}
