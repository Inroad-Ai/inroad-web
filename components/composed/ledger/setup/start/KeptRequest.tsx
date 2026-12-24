import type { ReactNode } from "react";

import { Icon } from "../../ui/Icon";

/** Says the words typed before signing in are safe. */
export function KeptRequest({
  text,
  lead,
  children,
}: {
  text: string;
  lead: string;
  children?: ReactNode;
}) {
  return text ? (
    <div className="car">
      <Icon name="build" size={16} />
      <span>
        {lead} <b>{text}</b>
      </span>
      {children}
    </div>
  ) : null;
}
