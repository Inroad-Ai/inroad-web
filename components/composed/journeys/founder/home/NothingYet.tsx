import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
import type { FounderRun } from "@/lib/api-client/client";
import type { ProductRef } from "@/lib/data/founder";
import type { FirstSearch } from "@/lib/founder/first-search";
import type { HomeCard } from "@/lib/founder/home";
import { homeStep } from "@/lib/founder/home-step";
import type { FounderIntent } from "@/lib/founder/product";
import { emptyResult } from "@/lib/founder/results";

import { countryName } from "../live/CountryPicker";
import { SearchAgain } from "../live/SearchAgain";
import { useStartSearch } from "../live/SearchGate";
import { SiteUnread } from "../live/SiteUnread";

const NOTES = 4;

function Card({
  title,
  why,
  notes = [],
  action,
  error,
}: {
  title: string;
  why: string;
  /** What the search says about how it looked. */
  notes?: string[];
  action: ReactNode;
  error?: string | null;
}) {
  return (
    <>
      <Panel title={title}>
        <p className="text-sm text-ink-muted">{why}</p>
        {notes.length ? (
          <div className="mt-3 text-sm">
            <h3 className="font-sans-semibold text-ink">How we looked</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-ink-muted">
              {notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="mt-4 flex flex-wrap gap-2">{action}</div>
      </Panel>
      {error ? <Notice boxed>{error}</Notice> : null}
    </>
  );
}

function StartCard({ target, run }: { target: ProductRef; run: FounderRun | null }) {
  const { start, busy, error } = useStartSearch(target);
  return (
    <Card
      title={run ? "The search did not finish" : "Your product is ready"}
      why={
        run
          ? (run.error ?? "Something went wrong on our side.")
          : "Start a search to find your first customers."
      }
      action={
        <Button size="sm" loading={busy} onClick={() => void start()}>
          {run ? "Try again" : "Find customers"}
        </Button>
      }
      error={error}
    />
  );
}

/** Home before there is a company to show: the one step that gets it going. */
export function NothingYet({
  card,
  target,
  run,
  first,
  product,
}: {
  card: HomeCard;
  target: ProductRef;
  run: FounderRun | null;
  first: FirstSearch;
  product: FounderIntent;
}) {
  const router = useRouter();
  if (card === "empty") {
    return (
      <Card
        {...emptyResult(product, run, countryName)}
        notes={[...new Set(run?.notes ?? [])].slice(0, NOTES)}
        action={
          <>
            <Button href="/product?tab=details" size="sm">
              Change who you want
            </Button>
            <SearchAgain target={target} label="Search again" variant="quiet" />
            {run?.competitors?.length ? (
              <Button href="/companies/competitors" variant="quiet" size="sm">
                See the competitors
              </Button>
            ) : null}
          </>
        }
      />
    );
  }
  if (card === "failed" || card === "ready") return <StartCard target={target} run={run} />;
  if (card === "site-step" && first.phase === "unread") {
    return (
      <SiteUnread
        target={target}
        website={first.website}
        onPage={() => router.push("/product?start=page")}
        onWords={() => router.push("/product?start=words")}
      />
    );
  }
  const step = homeStep(card === "site-step" ? first : null);
  return (
    <Card
      title={step.title}
      why={step.why}
      action={
        <Button href={step.href} size="sm">
          {step.cta}
        </Button>
      }
    />
  );
}
