import Link from "next/link";
import type { ReactNode } from "react";

import { Ic } from "./kit";

export interface SmallCardProps {
  /** A logo or a photo, 36px. */
  lead?: ReactNode;
  /** An icon name from icon-paths, for a thing with no picture of its own. */
  icon?: string;
  name: string;
  line?: ReactNode;
  /** Opens a page. `external` opens it in a new tab. */
  href?: string;
  external?: boolean;
  /** That page opens in a panel over this one, so this one must not scroll. */
  panel?: boolean;
  /** Opens it over this page. */
  onOpen?: () => void;
}

const LOOK =
  "flex h-full w-full min-w-0 items-center gap-3 rounded-card border border-line bg-surface p-3.5 text-left text-sm shadow-sm";

/** One thing in a short list: what it is, one quiet line, and all of it opens the thing. With
 * nothing to open it is plain text and has no arrow. */
export function SmallCard({
  lead,
  icon,
  name,
  line,
  href,
  external,
  panel,
  onOpen,
}: SmallCardProps) {
  const body = (
    <>
      {lead ??
        (icon ? (
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-nest bg-accent-subtle text-accent">
            <Ic n={icon} size="s" />
          </span>
        ) : null)}
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 break-words font-sans-semibold text-ink">{name}</span>
        {line ? <span className="block truncate text-xs text-ink-muted">{line}</span> : null}
      </span>
    </>
  );
  const opens = (
    <>
      {body}
      <span aria-hidden className="shrink-0 text-ink-muted">
        <Ic n="chev" size="s" />
      </span>
    </>
  );
  const look = `${LOOK} transition-colors duration-fast hover:border-line-strong hover:bg-surface-raised`;
  if (onOpen)
    return (
      <button type="button" aria-haspopup="dialog" onClick={onOpen} className={look}>
        {opens}
      </button>
    );
  if (href)
    return (
      <Link
        href={href}
        scroll={!panel}
        className={look}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {opens}
        {external ? <span className="sr-only">, opens in a new tab</span> : null}
      </Link>
    );
  return <div className={LOOK}>{body}</div>;
}
