import type { ReactNode } from "react";

import { Avatar } from "@/components/ui/Avatar";

/** One message of the conversation. The user's own is set in and tinted. */
export function MessageCard({
  from,
  when,
  mine = false,
  action,
  children,
}: {
  from: string;
  when?: string;
  mine?: boolean;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <li
      className={`rounded-card border border-line-strong px-4 py-3 text-sm ${
        mine ? "bg-surface-raised sm:ml-6" : "bg-paper"
      }`}
    >
      <div className="flex items-center gap-2">
        <Avatar name={from} size="xs" />
        <span className="font-sans-semibold text-ink">{mine ? "You" : from}</span>
        {when ? <span className="text-xs text-ink-muted">{when}</span> : null}
        {action ? <span className="ml-auto">{action}</span> : null}
      </div>
      <p className="mt-1.5 whitespace-pre-line break-words text-ink">{children}</p>
    </li>
  );
}
