"use client";

import { useRef } from "react";

import { useRouter } from "next/navigation";

import { pageHref } from "@/lib/ledger/routes";
import { closePopover, openPanel, togglePopover } from "@/lib/ledger/ui-store";
import { workStore } from "@/lib/ledger/work";
import { approve } from "@/lib/ledger/work-approvals";
import type { HomeApproval } from "@/lib/ledger/work-approvals";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Popover } from "../ui/Popover";

import { DecideChoices } from "./DecideChoices";
import { PortfolioForm } from "./PortfolioForm";
import { useOpenMessage } from "./use-open-message";

interface DecideProps {
  approval: HomeApproval;
  primary?: boolean;
}

/** The button of an approval. It opens the exact thing, or asks right here. */
export function Decide({ approval, primary = false }: DecideProps) {
  const { pipeline } = usePipeline();
  const router = useRouter();
  const openMessage = useOpenMessage();
  const anchor = useRef<HTMLButtonElement>(null);
  const { id, title, label, target } = approval;
  const popover = `decide-${id}`;
  const choice =
    target.kind === "reason" || target.kind === "sources" || target.kind === "watch"
      ? target.kind
      : undefined;
  const inPlace = Boolean(choice) || target.kind === "portfolio";

  const open = () => {
    switch (target.kind) {
      case "message":
        openMessage(target.id);
        return;
      case "item": {
        const item = workStore(pipeline)
          .get()
          .items.find((entry) => entry.name === target.name);
        if (item) openPanel("item", String(item.index));
        return;
      }
      case "reply":
        router.push(pageHref(pipeline, "reply"));
        return;
      case "offer":
        router.push(pageHref(pipeline, "done"));
        return;
      case "page":
        approve(pipeline, id, `You read: ${title}`, "First day");
        router.push(pageHref(pipeline, target.page));
        return;
      default:
        togglePopover(popover);
    }
  };

  return (
    <>
      <Button
        small
        look={primary ? "primary" : "plain"}
        ref={anchor}
        aria-label={`${label}: ${title}`}
        aria-haspopup={inPlace ? "dialog" : undefined}
        onClick={open}
      >
        {label}
      </Button>
      {inPlace ? (
        <Popover id={popover} anchor={anchor} align="end" className="wide" label={title}>
          {choice ? (
            <DecideChoices id={id} kind={choice} onDone={closePopover} />
          ) : (
            <PortfolioForm id={id} onDone={closePopover} />
          )}
        </Popover>
      ) : null}
    </>
  );
}
