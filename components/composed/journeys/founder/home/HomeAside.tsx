import Link from "next/link";

import { Ic } from "@/components/ui/kit";
import { Panel } from "@/components/ui/Panel";
import { useConnections } from "@/hooks/useConnections";

import { CONNECTIONS_HREF } from "../live/ReachTo";
import { SoonTag } from "../SoonTag";
import { AddPipeline } from "./AddPipeline";

function Step({ title, why, href }: { title: string; why: string; href: string }) {
  return (
    <li>
      <Link
        href={href}
        className="flex items-center gap-3 rounded-sm py-2.5 text-sm hover:bg-surface-raised"
      >
        <span aria-hidden className="h-4 w-4 shrink-0 rounded-full border border-line-control" />
        <span className="min-w-0 flex-1">
          <span className="block font-sans-semibold text-ink">{title}</span>
          <span className="block text-ink-muted">{why}</span>
        </span>
        <span className="text-ink-muted">
          <Ic n="chev" size="s" />
        </span>
      </Link>
    </li>
  );
}

/** The optional steps of the first day, and the other pipelines. */
export function HomeAside({ noWebsite }: { noWebsite: boolean }) {
  const { connections, loading } = useConnections();
  const mailOn = connections.some((c) => c.provider === "gmail" && c.status === "connected");
  return (
    <aside className="h-fit space-y-4">
      <Panel title="Finish when you want">
        <p className="mb-1 text-sm text-ink-muted">Nothing here blocks you.</p>
        <ul className="divide-y divide-line">
          {!loading && !mailOn ? (
            <Step
              title="Connect your email"
              why="So you can send from here"
              href={CONNECTIONS_HREF}
            />
          ) : null}
          {noWebsite ? (
            <Step
              title="Add your website"
              why="Buyers look for one to check what you sell"
              href="/product"
            />
          ) : null}
          <li className="flex items-center justify-between gap-3 py-2.5 text-sm">
            <span className="text-ink-muted">Choose when we look again</span>
            <SoonTag />
          </li>
        </ul>
      </Panel>
      <Panel title="Want something else too?">
        <p className="mb-3 text-sm text-ink-muted">
          Add another pipeline. We already know you, so it asks one thing.
        </p>
        <AddPipeline />
      </Panel>
    </aside>
  );
}

/** The design asks three questions here. Nothing stores the answers yet. */
export function ThreeAnswers() {
  return (
    <p className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
      Three answers that would help most
      <SoonTag />
    </p>
  );
}
