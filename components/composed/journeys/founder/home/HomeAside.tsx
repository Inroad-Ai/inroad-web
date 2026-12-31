import Link from "next/link";

import { Ic } from "@/components/ui/kit";
import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import { useConnections } from "@/hooks/useConnections";
import type { ProductRef } from "@/lib/data/founder";
import { useSearchAlerts } from "@/lib/data/founder-search-controls";
import { foundNames } from "@/lib/founder/search-controls";

import { CONNECTIONS_HREF } from "../live/ReachTo";
import { AddPipeline } from "./AddPipeline";
import { LookAgain } from "./LookAgain";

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

/** What a later search found, for a founder who asked to be told. */
export function NewSinceYouAsked({ target }: { target: ProductRef }) {
  const alerts = useSearchAlerts(target.goalId);
  const latest =
    alerts.status === "ready"
      ? alerts.data.find((alert) => alert.product_id === target.productId)
      : undefined;
  if (!latest) return null;
  return (
    <Panel title="New since you asked">
      <p className="mb-2 text-sm text-ink-muted">
        We found {foundNames(latest.names, latest.found)}.
      </p>
      <TextLink href="/companies">See the companies</TextLink>
    </Panel>
  );
}

/** The optional steps of the first day, and the other pipelines. */
export function HomeAside({ noWebsite, target }: { noWebsite: boolean; target: ProductRef }) {
  const { connections, loading } = useConnections();
  const mailOn = connections.some((c) => c.provider === "gmail" && c.status === "connected");
  return (
    <aside className="h-fit space-y-4">
      <NewSinceYouAsked target={target} />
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
              href="/product?tab=details"
            />
          ) : null}
          <li>
            <LookAgain target={target} />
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
