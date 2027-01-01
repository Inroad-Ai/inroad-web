import type { ReactNode } from "react";

import { Reveal } from "./Reveal";

export function SectionHeading({
  eyebrow,
  title,
  quiet,
  children,
}: {
  eyebrow: string;
  title: string;
  /** The second half of the headline, set in grey. */
  quiet: string;
  children: ReactNode;
}) {
  return (
    <Reveal className="mx-auto max-w-2xl text-center">
      <p className="lp-pill">{eyebrow}</p>
      <h2 className="lp-h2 mt-4">
        {title} <em>{quiet}</em>
      </h2>
      <p className="mt-4 text-pretty text-base text-ink-muted sm:text-lg">{children}</p>
    </Reveal>
  );
}
