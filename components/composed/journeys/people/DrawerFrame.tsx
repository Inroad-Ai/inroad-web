import type { ReactNode } from "react";

import { Ic } from "@/components/ui/kit";

/** Header, scrolling body and action footer of the person drawer. */
export function DrawerFrame({
  title,
  onClose,
  footer,
  children,
}: {
  title: string;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-3 border-b border-line px-5 py-3">
        <h2 className="min-w-0 flex-1 truncate font-sans-semibold text-ink">{title}</h2>
        <button
          type="button"
          aria-label="Close"
          className="rounded-sm p-1 text-ink-muted hover:text-ink"
          onClick={onClose}
        >
          <Ic n="x" />
        </button>
      </header>
      <div className="grid min-h-0 flex-1 auto-rows-max content-start gap-4 overflow-y-auto p-5">
        {children}
      </div>
      {footer ? (
        <footer className="flex flex-wrap items-center gap-2 border-t border-line p-4">
          {footer}
        </footer>
      ) : null}
    </div>
  );
}
