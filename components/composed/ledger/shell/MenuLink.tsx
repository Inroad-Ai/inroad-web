import type { ReactNode } from "react";

import Link from "next/link";

import { Icon } from "../ui/Icon";

interface MenuLinkProps {
  name: string;
  icon: string;
  href: string;
  on: boolean;
  small: boolean;
  count?: number;
  tone?: string;
  mark?: ReactNode;
  children?: ReactNode;
}

export function MenuLink({
  name,
  icon,
  href,
  on,
  small,
  count,
  tone = "",
  mark,
  children,
}: MenuLinkProps) {
  return (
    <div className={`nvi ${on ? "on" : ""}`}>
      <Link href={href} aria-current={on ? "page" : undefined} data-tip={small ? name : undefined}>
        <Icon name={icon} size={17} />
        <span>{name}</span>
        {mark}
        {count ? <em className={tone}>{count}</em> : null}
      </Link>
      {children}
    </div>
  );
}
