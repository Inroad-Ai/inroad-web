import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";

const LOOK = "break-words text-left underline-offset-4 hover:underline";

/** The name on a card. A click opens it in the side panel without leaving the page; one that
 * has its own page still opens there in a new tab. */
export function OpenTitle({
  href,
  onOpen,
  children,
}: {
  href?: string;
  onOpen: () => void;
  children: ReactNode;
}) {
  if (!href)
    return (
      <button type="button" aria-haspopup="dialog" onClick={onOpen} className={LOOK}>
        {children}
      </button>
    );
  const open = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onOpen();
  };
  return (
    <Link href={href} onClick={open} className={LOOK}>
      {children}
    </Link>
  );
}
