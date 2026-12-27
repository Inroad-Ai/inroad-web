import type { ReactNode } from "react";

export function WorkPersonBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line pt-5">
      <h2 className="text-base font-sans-semibold text-ink">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}
