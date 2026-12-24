import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";

import { Icon } from "./Icon";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** primary is the one main action of an area, quiet has no border, danger is red. */
  look?: "plain" | "primary" | "quiet" | "danger";
  small?: boolean;
  wide?: boolean;
  icon?: string;
  tip?: string;
  children?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

const LOOK = { plain: "", primary: "p", quiet: "g", danger: "rd" } as const;

export function Button({
  look = "plain",
  small,
  wide,
  icon,
  tip,
  className = "",
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  const classes = ["b", LOOK[look], small && "s", wide && "w", className].filter(Boolean).join(" ");
  return (
    <button type={type} className={classes} data-tip={tip} {...rest}>
      {icon ? <Icon name={icon} size={small ? 15 : 16} /> : null}
      {children === undefined ? null : <span>{children}</span>}
    </button>
  );
}
