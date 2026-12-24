"use client";

import type { ReactNode } from "react";

import { useRouter } from "next/navigation";

import { pageHref } from "@/lib/ledger/routes";
import type { PageKey } from "@/lib/ledger/types";
import { openOverlay, openPanel } from "@/lib/ledger/ui-store";

import { Icon } from "../ui/Icon";
import { Info } from "../ui/Info";
import { Mark } from "../ui/Mark";

import { usePipeline } from "./PipelineContext";

interface PageProps {
  title: string;
  icon: string;
  /** One or two sentences behind the small "i" beside the title. */
  tip?: string;
  /** Buttons for what this page can do. Asking and talking always follow them. */
  actions?: ReactNode;
  /** The page the Back button returns to. */
  back?: PageKey;
  className?: string;
  footer?: ReactNode;
  children: ReactNode;
}

/** The frame of every page: name, what this page can do, ask and talk. Always in this order. */
export function Page({ title, icon, tip, actions, back, className, footer, children }: PageProps) {
  const router = useRouter();
  const { pipeline } = usePipeline();
  return (
    <div className="wk0">
      <header className="tb0">
        {back ? (
          <button
            type="button"
            className="bk"
            onClick={() => router.push(pageHref(pipeline, back))}
          >
            <Icon name="undo" size={16} />
            Back
          </button>
        ) : null}
        <span className="ttl">
          {back ? null : <Icon name={icon} size={17} />}
          <h1>{title}</h1>
          {tip ? <Info text={tip} /> : null}
        </span>
        <span className="gx" />
        {actions}
        <span className="akg">
          <button type="button" className="b" onClick={() => openPanel("asks")}>
            <Mark size={18} />
            <span>Ask InRoad</span>
          </button>
          <button
            type="button"
            className="b"
            onClick={() => openOverlay("voice")}
            data-tip="Talk instead of typing"
            aria-label="Talk to InRoad"
          >
            <Icon name="mic" size={16} />
          </button>
        </span>
      </header>
      <main className={`bd ${className ?? ""}`.trim()} id="ledger-main" tabIndex={-1}>
        {children}
      </main>
      {footer}
    </div>
  );
}
