"use client";

import { APPS } from "@/lib/ledger/connections-data";
import { connectionStores } from "@/lib/ledger/connections-store";
import { openPanel } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Section } from "../ui/Section";

export function MailRights() {
  const { pipeline } = usePipeline();
  const link = useStore(connectionStores.of(pipeline)).links.Gmail;
  const app = APPS.find((entry) => entry.name === "Gmail");
  if (!app) return null;
  const lines = [
    ...app.uses.map((use) => ({ text: use.label, on: !link || link.allowed.includes(use.id) })),
    ...app.never.map((text) => ({ text, on: false })),
  ];
  return (
    <Section title={link ? "What Gmail lets us do" : "What Gmail would let us do"}>
      <ul className="wnt">
        {lines.map((line) => (
          <li key={line.text} className={line.on ? undefined : "no"}>
            <Icon name={line.on ? "check" : "x"} size={15} />
            <span>{line.text}</span>
          </li>
        ))}
      </ul>
      {link ? null : (
        <div className="rw">
          <Button small onClick={() => openPanel("app", "Gmail")}>
            Connect Gmail
          </Button>
        </div>
      )}
    </Section>
  );
}
