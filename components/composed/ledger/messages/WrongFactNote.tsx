"use client";

import Link from "next/link";

import { wrongFact } from "@/lib/ledger/fact-check";
import { knowsStores } from "@/lib/ledger/knows-store";
import { pageHref } from "@/lib/ledger/routes";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";
import { Icon } from "../ui/Icon";

/** Stands under a line that uses something the person marked as wrong. */
export function WrongFactNote({ text, sent = false }: { text: string; sent?: boolean }) {
  const { pipeline } = usePipeline();
  const fact = wrongFact(text, useStore(knowsStores.of(pipeline)));
  if (!fact) return null;
  return (
    <span className="wfn" role="note">
      <Icon name="q" size={14} />
      <span>
        {sent
          ? `This line went out with a ${fact.includes("$") ? "price" : "fact"} you marked as wrong: “${fact}”.`
          : `You said this is wrong: “${fact}”. Change this line before you send it.`}{" "}
        <Link href={pageHref(pipeline, "knows")}>See what we know</Link>
      </span>
    </span>
  );
}
