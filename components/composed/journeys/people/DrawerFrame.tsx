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
          className="grid place-items-center rounded-sm p-1 text-ink-muted hover:text-ink max-sm:-my-2 max-sm:-mr-3 max-sm:h-11 max-sm:w-11"
          onClick={onClose}
        >
          <Ic n="x" />
        </button>
      </header>
      <div className="grid min-h-0 flex-1 auto-rows-max grid-cols-1 content-start gap-4 overflow-y-auto p-5">
        {children}
      </div>
      {footer ? (
        <footer className="flex flex-wrap items-center gap-2 border-t border-line p-4 max-sm:py-3 max-sm:pb-[calc(0.75rem+var(--space-safe))] max-sm:[&>*:first-child]:w-full max-sm:[&>a]:grow max-sm:[&>button]:grow">
          {footer}
        </footer>
      ) : null}
    </div>
  );
}
