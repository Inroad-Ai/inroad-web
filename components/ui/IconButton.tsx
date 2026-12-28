import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Icon-only, so the accessible name has to be given explicitly. */
  label: string;
  /** Renders a Link instead of a button, same look. */
  href?: string;
  children: ReactNode;
}

const CLASSES =
  "relative inline-grid h-10 w-10 max-sm:h-11 max-sm:w-11 shrink-0 place-items-center rounded-sm border border-line-strong bg-surface text-ink shadow-sm transition-colors duration-fast hover:bg-surface-raised disabled:pointer-events-none disabled:opacity-50";

export function IconButton({ label, href, className = "", children, ...props }: IconButtonProps) {
  if (href !== undefined) {
    return (
      <Link href={href} aria-label={label} className={`${CLASSES} ${className}`}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" aria-label={label} className={`${CLASSES} ${className}`} {...props}>
      {children}
    </button>
  );
}
