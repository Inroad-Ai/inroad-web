"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { Ic } from "@/components/ui/kit";
import { Logo } from "@/components/ui/Logo";
import { Menu } from "@/components/ui/Menu";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { useRestoreFocus } from "@/hooks/useRestoreFocus";
import { useSignOut } from "@/hooks/useSignOut";

import { CreditsLink } from "./CreditsLink";

/** The side menu: a fixed rail on a wide screen, a drawer on a phone or tablet. */
export function SideRail({
  drawerOpen,
  onClose,
  fullName,
  onQuickActions,
  children,
}: {
  /** Only true where the menu is a drawer. */
  drawerOpen: boolean;
  onClose: () => void;
  fullName: string;
  onQuickActions: () => void;
  children: ReactNode;
}) {
  const { signOut, signingOut } = useSignOut();
  const rail = useRef<HTMLElement>(null);
  useEscapeKey(drawerOpen, onClose);
  useBodyScrollLock(drawerOpen);
  useRestoreFocus(drawerOpen);
  useEffect(() => {
    if (drawerOpen) rail.current?.focus();
  }, [drawerOpen]);

  return (
    <>
      {drawerOpen ? (
        <button type="button" aria-label="Close menu" className="scrim" onClick={onClose} />
      ) : null}
      <aside
        ref={rail}
        tabIndex={-1}
        className={`side outline-none ${drawerOpen ? "open" : ""}`}
        aria-label="Main"
      >
        <Link href="/overview" className="brand" aria-label="Introlee home" onClick={onClose}>
          <Logo />
        </Link>
        <button type="button" className="quick" onClick={onQuickActions}>
          <Ic n="zap" size="s" />
          Quick actions
          <span className="kbd">Ctrl K</span>
        </button>
        {children}
        <CreditsLink onClick={onClose} />
        <div className="me">
          <Avatar name={fullName || "You"} size="sm" />
          <Link href="/profile" className="sm m" onClick={onClose}>
            {fullName || "Your profile"}
          </Link>
          <Link href="/settings" aria-label="Settings" className="iconb" onClick={onClose}>
            <Ic n="sliders" />
          </Link>
          <Menu
            label="Account"
            size="compact"
            trigger={<span aria-hidden>...</span>}
            items={[
              {
                key: "sign-out",
                label: signingOut ? "Signing out..." : "Sign out",
                disabled: signingOut,
                onSelect: signOut,
              },
            ]}
          />
        </div>
      </aside>
    </>
  );
}
