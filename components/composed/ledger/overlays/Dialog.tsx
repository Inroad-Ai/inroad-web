"use client";

import { useRef } from "react";
import type { ReactNode } from "react";

import { closeDialog } from "@/lib/ledger/ui-store";

import { useFocusTrap } from "./use-focus-trap";

interface DialogProps {
  title: string;
  actions: ReactNode;
  children: ReactNode;
}

export function Dialog({ title, actions, children }: DialogProps) {
  const box = useRef<HTMLDivElement>(null);
  useFocusTrap(box, closeDialog);
  return (
    <div
      className="ov c"
      onClick={(event) => {
        if (event.target === event.currentTarget) closeDialog();
      }}
    >
      <div className="dl" role="alertdialog" aria-modal="true" aria-label={title} ref={box}>
        <h2>{title}</h2>
        <p>{children}</p>
        <div className="rw">{actions}</div>
      </div>
    </div>
  );
}
