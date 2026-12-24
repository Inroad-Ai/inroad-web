"use client";

import { useState } from "react";

import { ThemeControl } from "@/components/composed/ThemeControl";
import { Drawer } from "@/components/ui/Drawer";
import { IconButton } from "@/components/ui/IconButton";
import { CloseIcon, MenuIcon } from "@/components/ui/Icons";
import { Logo } from "@/components/ui/Logo";
import { NAV_LINKS } from "@/lib/landing/sections";

/** Section links and the theme control for screens too narrow for the header bar. */
export function LandingMobileMenu() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <IconButton
        label="Open menu"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="md:hidden"
      >
        <MenuIcon />
      </IconButton>
      <Drawer open={open} onClose={close} label="Menu">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between px-4 pb-4 pt-5">
            <Logo />
            <IconButton label="Close menu" onClick={close}>
              <CloseIcon />
            </IconButton>
          </div>
          <nav aria-label="Sections" className="flex-1 px-3">
            <ul className="grid gap-1">
              {NAV_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={close}
                    className="block rounded-sm px-3 py-3 text-base font-sans-semibold text-ink transition-colors duration-fast hover:bg-ink/5"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="border-t border-line px-4 py-4">
            <p className="mb-2 text-xs font-sans-semibold uppercase tracking-wide text-ink-muted">
              Theme
            </p>
            <ThemeControl />
          </div>
        </div>
      </Drawer>
    </>
  );
}
