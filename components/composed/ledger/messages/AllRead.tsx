"use client";

import { useRouter } from "next/navigation";

import { pageHref } from "@/lib/ledger/routes";
import { openPanel } from "@/lib/ledger/ui-store";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

/** Nothing waits any more. Says what went out and what to do next. */
export function AllRead() {
  const { pipeline, info, data } = usePipeline();
  const { messages } = useWork();
  const router = useRouter();
  const sent = messages.filter((message) => message.status === "sent").length;
  const word = `${info.draftWord}${sent === 1 ? "" : "s"}`;
  return (
    <div className="g0">
      <div className="gic">
        <Icon name="check" size={30} />
      </div>
      <h2 className="big">You read them all</h2>
      <p className="ld">
        {sent ? `You sent ${sent} ${word}. ` : ""}
        We put each answer on your home page.
      </p>
      <div className="rw">
        <Button look="primary" onClick={() => router.push(pageHref(pipeline, "board"))}>
          See who you wait for
        </Button>
        <Button icon="search" onClick={() => openPanel("more")}>
          {data.verbs.more}
        </Button>
      </div>
    </div>
  );
}
