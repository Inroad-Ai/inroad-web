import type { ReactNode } from "react";

type Tone = "plain" | "accent" | "soft";

const TONES: Record<Tone, string> = {
  plain: "border border-line bg-surface shadow-sm",
  accent: "border border-accent-line bg-gradient-to-b from-surface to-accent-subtle",
  soft: "bg-surface-raised",
};

export function Panel({
  title,
  action,
  children,
  tone = "plain",
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  tone?: Tone;
}) {
  return (
    <section className={`rounded-card p-5 ${TONES[tone]}`}>
      {title || action ? (
        <div className="mb-3 flex items-center justify-between gap-3">
          {title ? <h2 className="text-[15px] text-ink">{title}</h2> : <span />}
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}
