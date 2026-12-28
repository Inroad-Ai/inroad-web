import type { ReactNode } from "react";

/** One white block of a call or conversation page: a title, an action, its content. */
export function CallCard({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-card border border-line-strong bg-paper px-5 py-4">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 className="text-base font-sans-semibold text-ink">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
