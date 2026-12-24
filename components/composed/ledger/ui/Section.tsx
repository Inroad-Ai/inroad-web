import type { ReactNode } from "react";

interface SectionProps {
  title: ReactNode;
  side?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Section({ title, side, className = "", children }: SectionProps) {
  return (
    <section className={`bxs ${className}`.trim()}>
      <div className="sh1">
        <h2>{title}</h2>
        <span className="gx" />
        {side}
      </div>
      {children}
    </section>
  );
}
