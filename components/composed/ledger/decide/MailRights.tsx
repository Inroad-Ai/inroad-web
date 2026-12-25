"use client";

import { connectionStores, mailApp } from "@/lib/ledger/connections-store";
import { openPanel } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Section } from "../ui/Section";

export function MailRights() {
  const { pipeline } = usePipeline();
  const connections = useStore(connectionStores.of(pipeline));
  const app = mailApp(connections);
  const link = connections.links[app.name];
  const lines = [
    ...app.uses.map((use) => ({ text: use.label, on: !link || link.allowed.includes(use.id) })),
    ...app.never.map((text) => ({ text, on: false })),
  ];
  return (
    <Section title={link ? `What ${app.name} lets us do` : `What ${app.name} would let us do`}>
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
          <Button small onClick={() => openPanel("app", app.name)}>
            Connect {app.name}
          </Button>
        </div>
      )}
    </Section>
  );
}
