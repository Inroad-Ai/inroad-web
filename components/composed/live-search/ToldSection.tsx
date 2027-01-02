import type { ReactNode } from "react";

import { ResultSection } from "./ResultSection";

/** The last part of every pipeline: what the person told us, and the button that changes it. */
export function ToldSection({
  id,
  title,
  name,
  line,
  change,
  href,
  onChange,
}: {
  id: string;
  title: string;
  name: ReactNode;
  line?: ReactNode;
  /** What the button says, such as "Change your product". */
  change: string;
  href?: string;
  onChange?: () => void;
}) {
  return (
    <ResultSection id={id} title={title} action={change} href={href} onAction={onChange}>
      <div className="break-words rounded-card border border-line bg-surface p-4 text-sm shadow-sm">
        <p className="font-sans-semibold text-ink">{name}</p>
        {line ? <p className="mt-0.5 text-ink-muted">{line}</p> : null}
      </div>
    </ResultSection>
  );
}
