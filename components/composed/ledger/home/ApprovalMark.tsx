"use client";

import type { HomeApproval } from "@/lib/ledger/work-approvals";

import { useWork } from "../shell/use-work";
import { Icon } from "../ui/Icon";
import { ItemMark } from "../ui/ItemMark";

const ICONS: Partial<Record<HomeApproval["target"]["kind"], string>> = {
  watch: "eye",
  page: "file",
};

/** The picture of the company or person a question is about, or a plain icon for the rest. */
export function ApprovalMark({ approval, size }: { approval: HomeApproval; size: number }) {
  const { messages } = useWork();
  const { target, title } = approval;
  if (target.kind === "item") return <ItemMark name={target.name} size={size} />;
  if (target.kind === "message") {
    const about = messages.find((message) => message.id === target.id)?.about;
    return <ItemMark name={about ?? title.replace(/^.* (?:to|for) /, "")} size={size} />;
  }
  return (
    <i className="ico">
      <Icon name={ICONS[target.kind] ?? "q"} size={16} />
    </i>
  );
}
