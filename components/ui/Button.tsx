import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

import { SpinnerIcon } from "./Icons";

type Variant = "primary" | "quiet" | "ghost";
type Size = "xs" | "sm" | "md" | "lg";
type IconPosition = "start" | "end";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-accent text-on-ink shadow-sm hover:bg-accent-hover",
  quiet: "border border-line-strong bg-surface text-ink shadow-sm hover:bg-surface-raised",
  ghost: "text-ink-muted hover:bg-ink/5 hover:text-ink",
};

/** Every size is finger height on a phone. */
const SIZES: Record<Size, string> = {
  /** Matches Menu's `sm` trigger, for inline actions beside one. */
  xs: "h-7 gap-1.5 px-2.5 text-xs touch:h-11 touch:px-3 touch:text-sm",
  sm: "h-8 gap-1.5 px-3 text-sm touch:h-11",
  md: "h-9 gap-2 px-4 text-sm touch:h-11",
  lg: "h-11 gap-2 px-5 text-base",
};

const BASE_CLASSES =
  "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-sm font-sans font-sans-semibold transition duration-fast ease-standard active:translate-y-px disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none [&_svg]:h-4 [&_svg]:w-4 [&_svg]:shrink-0";

interface SharedProps {
  variant?: Variant;
  size?: Size;
  /** Rendered beside the label; sized to match it. */
  icon?: ReactNode;
  iconPosition?: IconPosition;
}

interface ButtonProps extends SharedProps, ButtonHTMLAttributes<HTMLButtonElement> {
  href?: undefined;
  /** Disables the button and swaps the icon for a spinner while an action runs. */
  loading?: boolean;
}

interface ButtonLinkProps extends SharedProps, AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  loading?: undefined;
}

/** Same visual component whether it acts as a button or navigates — pass `href` to render a Link. */
export function Button({
  variant = "primary",
  size = "md",
  className = "",
  icon,
  iconPosition = "start",
  loading = false,
  href,
  children,
  ...props
}: ButtonProps | ButtonLinkProps) {
  const classes = `${BASE_CLASSES} ${SIZES[size]} ${VARIANTS[variant]} ${className}`;
  const lead = loading ? <SpinnerIcon /> : icon;
  const content = (
    <>
      {iconPosition === "start" ? lead : null}
      {children}
      {iconPosition === "end" ? lead : null}
    </>
  );

  if (href !== undefined) {
    return (
      <Link href={href} className={classes} {...(props as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {content}
      </Link>
    );
  }

  const buttonProps = props as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      {...buttonProps}
      className={classes}
      disabled={buttonProps.disabled || loading}
      aria-busy={loading || undefined}
    >
      {content}
    </button>
  );
}
