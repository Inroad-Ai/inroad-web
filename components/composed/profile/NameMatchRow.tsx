import type { ReactNode } from "react";

import { TextLink } from "@/components/ui/TextLink";
import type { NameMatch } from "@/lib/api-client/profile-name-search";
import { siteOf } from "@/lib/profile-name-search";
import { safeHref } from "@/lib/safe-href";

/** One page found by name: what it is, where it is, why it was picked, and the
 * answers to it. */
export function NameMatchRow({ match, children }: { match: NameMatch; children: ReactNode }) {
  const href = safeHref(match.url);
  return (
    <li className="flex flex-col gap-3 py-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 break-words text-sm">
        <p className="text-xs text-ink-muted">{match.label}</p>
        <p className="mt-1">
          {href ? (
            <TextLink href={href} external>
              {match.title}
            </TextLink>
          ) : (
            <span className="text-ink">{match.title}</span>
          )}
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          {siteOf(match.url)}. {match.reason}.
        </p>
      </div>
      <div className="flex shrink-0 gap-2">{children}</div>
    </li>
  );
}
