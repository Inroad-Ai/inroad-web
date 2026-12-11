import type { ReactNode } from "react";

/** List and detail side by side. On a phone the detail shows only when `detailOpen`. */
export function TwoPane({
  list,
  detail,
  detailOpen,
}: {
  list: ReactNode;
  detail: ReactNode;
  detailOpen: boolean;
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className={detailOpen ? "hidden lg:block" : ""}>{list}</div>
      <div className={detailOpen ? "" : "hidden lg:block"}>{detail}</div>
    </div>
  );
}
