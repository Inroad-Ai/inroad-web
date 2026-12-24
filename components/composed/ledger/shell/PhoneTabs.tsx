"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { PIPELINE_MENU } from "@/lib/ledger/menu";
import { pageHref } from "@/lib/ledger/routes";
import { openOverlay } from "@/lib/ledger/ui-store";

import { Icon } from "../ui/Icon";

import { usePipeline } from "./PipelineContext";

export function PhoneTabs() {
  const { pipeline, data } = usePipeline();
  const page = usePathname().split("/").at(-1);
  const main = PIPELINE_MENU[pipeline][0];
  const tab = (name: string, icon: string, target: Parameters<typeof pageHref>[1]) => (
    <Link
      href={pageHref(pipeline, target)}
      className={page === target ? "on" : ""}
      aria-current={page === target ? "page" : undefined}
    >
      <Icon name={icon} size={19} />
      <span>{name}</span>
    </Link>
  );
  return (
    <nav className="tab5" aria-label="Main on phone">
      {tab("Home", "home", "home")}
      {main ? tab(main.page === "mmap" ? "Map" : main.name, main.icon, main.page) : null}
      <button type="button" className="tk" onClick={() => openOverlay("voice")}>
        <Icon name="mic" size={20} />
        <span>Talk</span>
      </button>
      {tab(data.pageNames.board, "cols", "board")}
      <button type="button" onClick={() => openOverlay("actions")}>
        <Icon name="list" size={19} />
        <span>More</span>
      </button>
    </nav>
  );
}
