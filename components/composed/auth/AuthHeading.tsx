import type { ReactNode } from "react";

import { Spinner } from "@/components/ui/Spinner";

/** Heading and subline: the top of every auth screen. */
export function AuthHeading({
  isLive = false,
  title,
  children,
}: {
  /** A spinner, for a screen that is still working. */
  isLive?: boolean;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div>
      {isLive ? <Spinner /> : null}
      <h1 className="mt-3 text-balance text-3xl font-sans-bold tracking-tight text-ink">{title}</h1>
      {children ? <p className="mt-4 text-base text-ink-muted">{children}</p> : null}
    </div>
  );
}
