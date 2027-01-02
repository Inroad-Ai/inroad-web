import type { ReactNode } from "react";

import { PageHeader } from "@/components/ui/PageHeader";

/** Home of every pipeline: hello and what is waiting, the numbers, what to do now on the left
 * and what is coming on the right. */
export function HomeTemplate({
  title,
  sub,
  action,
  headerActions,
  top,
  aside,
  bottom,
  children,
}: {
  title: string;
  /** What is waiting, in one line. */
  sub: ReactNode;
  /** The one next step, and at most one quiet button before it. */
  action?: ReactNode;
  headerActions?: ReactNode;
  /** The numbers, or what needs a yes, over the whole width. */
  top?: ReactNode;
  aside?: ReactNode;
  bottom?: ReactNode;
  children?: ReactNode;
}) {
  return (
    // dashboard.css takes the line off every button in the app, so the page asks for it back.
    <div className="grid grid-cols-1 gap-4 [&_button]:border-solid">
      <PageHeader title="Home" icon="home" actions={headerActions} />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-sans-semibold text-ink sm:text-2xl">{title}</h2>
          <div className="mt-1 text-sm text-ink-muted">{sub}</div>
        </div>
        {action ? <div className="flex flex-wrap gap-2">{action}</div> : null}
      </div>
      {top}
      {aside ? (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-main-side">
          <div className="grid min-w-0 grid-cols-1 gap-4">{children}</div>
          <aside className="grid min-w-0 grid-cols-1 gap-4">{aside}</aside>
        </div>
      ) : (
        children
      )}
      {bottom}
    </div>
  );
}
