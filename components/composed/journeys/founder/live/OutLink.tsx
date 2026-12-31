import type { ReactNode } from "react";

import { webLink } from "@/lib/founder/customers";

/** A page outside IntroLee. Plain text when the address is not a web link. */
export function OutLink({ href, children }: { href?: string | null; children: ReactNode }) {
  const link = webLink(href);
  if (!link) return <>{children}</>;
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-4"
    >
      {children}
    </a>
  );
}
