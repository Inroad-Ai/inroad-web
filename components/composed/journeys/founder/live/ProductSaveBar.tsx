import type { ReactNode } from "react";

import { Notice } from "@/components/ui/Notice";

/** Moves to the first required row left empty, after a try to save. */
export function scrollToInvalid() {
  requestAnimationFrame(() => {
    document
      .querySelector("[data-invalid]")
      ?.scrollIntoView({ block: "center", behavior: "smooth" });
  });
}

/** One bar for the whole product page. It appears once something changed. */
export function ProductSaveBar({
  visible,
  message,
  problem,
  aboveTabs = false,
  children,
}: {
  visible: boolean;
  message: string;
  problem: string | null;
  /** The founder's phone has a bar at the bottom: stay clear of it. */
  aboveTabs?: boolean;
  children: ReactNode;
}) {
  if (!visible) return null;
  return (
    <div
      className={`sticky bottom-0 z-10 mt-8 border-t border-line bg-paper py-3 ${aboveTabs ? "max-md:bottom-tabbar max-md:pb-8" : ""}`}
    >
      {problem ? (
        <Notice boxed className="mb-3">
          {problem}
        </Notice>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        <p className="mr-auto text-sm text-ink-muted">{message}</p>
        {children}
      </div>
    </div>
  );
}
