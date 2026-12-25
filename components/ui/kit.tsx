import type { ReactNode } from "react";

import { ICON_PATHS } from "./icon-paths";

type IconSize = "" | "s" | "xs" | "l";

export function Ic({ n, size = "" }: { n: string; size?: IconSize }) {
  return (
    <svg
      className={`i ${size}`}
      viewBox="0 0 24 24"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: ICON_PATHS[n] ?? ICON_PATHS.dots }}
    />
  );
}

export function Status({
  tone = "",
  children,
}: {
  tone?: "" | "amber" | "rose" | "teal" | "faint" | "ochre";
  children?: ReactNode;
}) {
  return (
    <span className={`st ${tone}`}>
      <i />
      {children}
    </span>
  );
}

export function Av({
  i,
  c = 1,
  size = "",
}: {
  i: string;
  c?: number;
  size?: "" | "lg" | "xl" | "xs";
}) {
  return <span className={`av ${size} c${c}`}>{i}</span>;
}
