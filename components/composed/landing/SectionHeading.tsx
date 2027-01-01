import type { ReactNode } from "react";

import { Reveal } from "./Reveal";

export function SectionHeading({
  index,
  eyebrow,
  title,
  quiet,
  children,
}: {
  /** The section's number on the page, such as "02". */
  index: string;
  eyebrow: string;
  title: string;
  /** The second half of the headline, set in grey. */
  quiet: string;
  children: ReactNode;
}) {
  return (
    <Reveal className="lp-head">
      <p className="lp-eyebrow">
        <b>{index}</b>
        {eyebrow}
      </p>
      <h2 className="lp-h2">
        {title} <em>{quiet}</em>
      </h2>
      <p className="lp-lede">{children}</p>
    </Reveal>
  );
}
