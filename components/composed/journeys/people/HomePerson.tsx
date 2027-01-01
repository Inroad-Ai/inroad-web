"use client";

import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";

import { SidePanel } from "@/components/ui/SidePanel";

import { MeetPersonDrawer } from "./MeetPersonDrawer";

export type OpenPerson = (id: string) => void;

/** A person on Home. A click opens them in the side panel without leaving the page; a new
 * tab still gets their own address. */
export function PersonLink({
  id,
  onOpen,
  className,
  children,
}: {
  id: string;
  /** Without it, the link goes to their page. */
  onOpen?: OpenPerson;
  className?: string;
  children: ReactNode;
}) {
  const open = (event: MouseEvent) => {
    if (!onOpen || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onOpen(id);
  };
  return (
    <Link href={`/contacts/${id}`} onClick={open} className={className}>
      {children}
    </Link>
  );
}

/** The same panel the People page opens, over Home. */
export function HomePersonPanel({
  id,
  goalId,
  onClose,
}: {
  id: string | null;
  goalId: string;
  onClose: () => void;
}) {
  return (
    <SidePanel open={id !== null} size="read" label="Person" onClose={onClose}>
      {id ? <MeetPersonDrawer id={id} goalId={goalId} onClose={onClose} /> : null}
    </SidePanel>
  );
}
