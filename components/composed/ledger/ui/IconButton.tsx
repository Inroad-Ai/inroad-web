import type { ButtonHTMLAttributes } from "react";

import { Icon } from "./Icon";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: string;
  label: string;
  tip?: string;
  size?: number;
}

export function IconButton({
  icon,
  label,
  tip,
  size = 17,
  className = "",
  ...rest
}: IconButtonProps) {
  return (
    <button
      type="button"
      className={`ib ${className}`.trim()}
      aria-label={label}
      data-tip={tip ?? label}
      {...rest}
    >
      <Icon name={icon} size={size} />
    </button>
  );
}
