"use client";

import { useRef } from "react";
import type { ReactNode } from "react";

import { closePanel } from "@/lib/ledger/ui-store";

import { IconButton } from "../ui/IconButton";

import { useFocusTrap } from "./use-focus-trap";

interface SidePanelProps {
  title: string;
  footer?: ReactNode;
  children: ReactNode;
}

export function SidePanel({ title, footer, children }: SidePanelProps) {
  const box = useRef<HTMLElement>(null);
  useFocusTrap(box, closePanel);
  return (
    <>
      <div className="ov" onClick={closePanel} />
      <aside className="pn" role="dialog" aria-modal="true" aria-label={title} ref={box}>
        <header>
          <h2>{title}</h2>
          <IconButton icon="x" label="Close" onClick={closePanel} />
        </header>
        <div className="pb">{children}</div>
        {footer ? <footer>{footer}</footer> : null}
      </aside>
    </>
  );
}
