import type { CSSProperties } from "react";

import { ICON_PATHS } from "./icon-paths";

export type IconName = keyof typeof ICON_PATHS;

export const isIconName = (name: string): name is IconName => name in ICON_PATHS;

export function Icon({ name, size = 16 }: { name: string; size?: number }) {
  return (
    <svg
      className="i"
      width={size}
      height={size}
      style={{ "--icon": `${size}px` } as CSSProperties}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      {isIconName(name) ? ICON_PATHS[name] : null}
    </svg>
  );
}
