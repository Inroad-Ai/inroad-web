import type { ReactNode } from "react";

import Link from "next/link";

import { Bone } from "../ui/Bone";
import { Icon } from "../ui/Icon";

interface MenuLinkProps {
  name: string;
  icon: string;
  href: string;
  on: boolean;
  small: boolean;
  count?: number;
  /** The number is not read yet, so a grey bar stands in for it. */
  waiting?: boolean;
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
  waiting = false,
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
        {waiting ? <Bone className="mnw" width={18} /> : null}
        {count && !waiting ? <em className={tone}>{count}</em> : null}
      </Link>
      {children}
    </div>
  );
}
