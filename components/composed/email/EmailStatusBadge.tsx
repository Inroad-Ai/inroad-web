import { Badge } from "@/components/ui/Badge";
import { Ic } from "@/components/ui/kit";
import {
  checkedLabel,
  describeEmailStatus,
  emailLevelTone,
  providerLabel,
  type EmailTrustLevel,
} from "@/lib/email-trust";

/** One icon per level, so the state never rests on colour alone. */
const ICON: Record<EmailTrustLevel, string> = {
  positive: "check",
  caution: "flag",
  risk: "flag",
  danger: "x",
};

/** How far to trust an email address: an icon and a word, then a plain-English
 * hint. With `source`, also where it came from and when it was last checked. */
export function EmailStatusBadge({
  status,
  provider,
  checkedAt,
  source = false,
  hint,
  className = "",
}: {
  status: string | null | undefined;
  provider?: string | null;
  checkedAt?: string | null;
  source?: boolean;
  /** Replaces the usual hint, when the caller knows more about where the address came from. */
  hint?: string;
  className?: string;
}) {
  const view = describeEmailStatus(status);
  return (
    <span
      className={`inline-flex min-w-0 max-w-full flex-wrap items-center gap-x-2 gap-y-1 ${className}`}
    >
      <Badge tone={emailLevelTone(view.level)}>
        <Ic n={ICON[view.level]} size="xs" />
        {view.label}
      </Badge>
      <span className="min-w-0 text-xs text-ink-muted">{hint ?? view.hint}</span>
      {source ? (
        <span className="text-xs text-ink-faint">
          {providerLabel(provider)}
          {checkedAt === undefined ? "" : ` · ${checkedLabel(checkedAt)}`}
        </span>
      ) : null}
    </span>
  );
}
