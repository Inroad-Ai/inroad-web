"use client";

import type { HomeApproval } from "@/lib/ledger/work-approvals";

import { Face } from "../ui/Face";
import { Icon } from "../ui/Icon";

import { Decide } from "./Decide";

const ICONS: Record<HomeApproval["target"]["kind"], string> = {
  message: "mail",
  item: "q",
  reply: "chat",
  offer: "clock",
  portfolio: "q",
  reason: "q",
  sources: "q",
  watch: "eye",
  page: "file",
};

interface ApprovalsProps {
  list: HomeApproval[];
  /** The big card above holds something that waits as well. */
  more?: boolean;
}

export function Approvals({ list, more }: ApprovalsProps) {
  if (!list.length) {
    return (
      <p className="mu nyn">
        {more ? "Nothing else waits" : "Nothing waits"} for your yes. We show the next one here.
      </p>
    );
  }
  return (
    <ul className="ny2">
      {list.map((approval) => (
        <li key={approval.id}>
          <Lead approval={approval} />
          <div>
            <b>{approval.title}</b>
            <small>{approval.why}</small>
          </div>
          <Decide approval={approval} />
        </li>
      ))}
    </ul>
  );
}

function Lead({ approval }: { approval: HomeApproval }) {
  const { kind } = approval.target;
  const name = approval.title.match(/^Message to (.+)$/)?.[1];
  if (name) return <Face name={name} size={30} />;
  if (approval.title.startsWith("Send Hana")) return <Face name="Hana Yousaf" size={30} />;
  const reminder = approval.title.startsWith("Reminder");
  return (
    <i className="ico">
      <Icon name={reminder ? "clock" : ICONS[kind]} size={16} />
    </i>
  );
}
