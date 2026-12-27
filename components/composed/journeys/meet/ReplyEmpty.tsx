import type { ReactNode } from "react";

/** The letter before there is an answer, so the page keeps its shape. */
export function ReplyEmpty({ name, children }: { name: string; children?: ReactNode }) {
  return (
    <div className="rounded-card border border-line-strong bg-paper shadow-pop">
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3 text-sm">
        <span className="text-ink-muted">To</span>
        <span className="min-w-0 break-words font-sans-semibold text-ink">{name}</span>
      </div>
      <p className="min-h-48 px-5 py-4 text-base text-ink-muted">
        Your answer appears here. You read it before anything is sent.
      </p>
      {children ? <div className="border-t border-line px-4 py-3">{children}</div> : null}
    </div>
  );
}
