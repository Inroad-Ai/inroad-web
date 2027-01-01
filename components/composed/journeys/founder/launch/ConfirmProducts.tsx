"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import type { ProductRef } from "@/lib/data/founder";
import { startProducts, useKnownSites } from "@/lib/data/founder-start";
import { websitesIn } from "@/lib/founder/product";
import { useGoals } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

import { AskSite } from "./AskSite";
import { SameProduct } from "./SameProduct";
import { SeenSite } from "./SeenSite";
import { SiteChoice } from "./SiteChoice";
import { goToProblem, useWhoToFind, WhoToFind } from "./WhoToFind";

/** As many as the API keeps in one pipeline. */
const MAX_SITES = 10;

/** The button shows up where the one before it was, so the second tap of a double tap lands on
 * it. That tap must not start a search that spends credits. */
const TOO_SOON_MS = 800;

const FAILED = "We could not start that. Try again in a moment.";

/** The one question between "find customers for ledgerly.app" and a running search. The
 * pipeline is made only after a yes, and Home then shows the results as they arrive. */
export function ConfirmProducts({
  text,
  force,
  into,
  replacing,
  backLabel,
  onBack,
  onStarted,
}: {
  /** The sentence that names the new pipeline. */
  text: string;
  /** The founder chose to add it although it is close to one they have. */
  force: boolean;
  /** The pipeline the products join. Without it a new one is made. */
  into?: string;
  /** The pipeline the new one takes the place of. */
  replacing?: Goal;
  /** What the way back says. With it, the way back is always shown. */
  backLabel?: string;
  onBack: () => void;
  onStarted: () => void;
}) {
  const router = useRouter();
  const { goals, addGoal, setActive } = useGoals();
  const [sites, setSites] = useState(() => websitesIn(text).slice(0, MAX_SITES));
  const [picks, setPicks] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const who = useWhoToFind(text);
  const goalId = useRef<string | null>(into ?? null);
  const done = useRef(new Map<string, ProductRef>());
  const heading = useRef<HTMLHeadingElement>(null);
  const askedAt = useRef(0);
  useEffect(() => {
    askedAt.current = Date.now();
    heading.current?.focus();
  }, [sites.length]);

  const founderGoals = goals.filter((goal) => goal.journey === "founder" && !goal.done);
  const [searched] = useState(() => founderGoals.map((goal) => goal.id));
  const known = useKnownSites(searched, sites);
  const existing = known.status === "ready" ? known.data : null;

  const isPicked = (site: string) => picks[site] ?? !existing?.has(site);
  const chosen = sites.length === 1 ? sites : sites.filter(isPicked);

  function open(id: string) {
    setActive(id);
    onStarted();
  }

  async function make(): Promise<string | null> {
    if (goalId.current) return goalId.current;
    const made = await addGoal(text, "founder", force, {}, false, replacing);
    if (!made.ok) {
      setProblem(made.message);
      return null;
    }
    goalId.current = made.goalId ?? null;
    return goalId.current;
  }

  async function start() {
    if (Date.now() - askedAt.current < TOO_SOON_MS) return;
    setTried(true);
    if (Object.keys(who.errors).length) return goToProblem(who.errors);
    setBusy(true);
    setProblem(null);
    try {
      const id = await make();
      if (id) {
        await startProducts(id, chosen, who.answers, done.current, Boolean(into));
        open(id);
        return;
      }
    } catch (caught) {
      setProblem(caught instanceof Error && caught.message ? caught.message : FAILED);
    }
    setBusy(false);
  }

  async function describe() {
    setBusy(true);
    setProblem(null);
    const id = await make();
    setBusy(false);
    if (!id) return;
    open(id);
    router.push("/product?start=words");
  }

  if (sites.length === 0) {
    return (
      <div className="grid gap-4">
        <AskSite onSites={(found) => setSites(found.slice(0, MAX_SITES))} onBack={onBack} />
        <p className="text-sm text-ink-muted">
          No website yet?{" "}
          <button
            type="button"
            disabled={busy}
            className="text-ink underline underline-offset-4 touch:min-h-11"
            onClick={() => void describe()}
          >
            Describe it instead
          </button>
        </p>
        {problem ? <Notice boxed>{problem}</Notice> : null}
      </div>
    );
  }

  const same = sites.length === 1 ? existing?.get(sites[0]) : undefined;
  if (same) {
    return (
      <div className="grid gap-4">
        <SameProduct
          existing={same}
          adding={busy}
          problem={problem}
          onSearching={() => open(same.target.goalId)}
          onAdd={() => void start()}
          onLeave={() => open(same.target.goalId)}
        />
        <Button variant="ghost" className="w-fit" disabled={busy} onClick={onBack}>
          {backLabel ?? "Back"}
        </Button>
      </div>
    );
  }

  const many = sites.length > 1;
  return (
    <div className="grid gap-4">
      <div>
        <h3
          ref={heading}
          tabIndex={-1}
          className="text-base font-sans-semibold text-ink outline-none"
        >
          {many ? "Are these your products?" : "Is this your product?"}
        </h3>
        <p className="mt-1 text-sm text-ink-muted">
          {many
            ? "Tick the ones that are yours. Each one gets its own search, and each search spends credits."
            : "Say who you want and we start looking. Results show on Home as they arrive."}
        </p>
      </div>
      {many ? (
        <div className="grid gap-2">
          {sites.map((site) => (
            <SiteChoice
              key={site}
              website={site}
              checked={isPicked(site)}
              known={existing?.has(site) ?? false}
              onChange={(checked) => setPicks((now) => ({ ...now, [site]: checked }))}
            />
          ))}
        </div>
      ) : (
        <SeenSite website={sites[0]} />
      )}
      <WhoToFind answers={who.answers} errors={tried ? who.errors : {}} onChange={who.change} />
      {known.status === "error" ? (
        <Notice boxed>
          We could not check whether you already have this product.{" "}
          <button type="button" className="underline underline-offset-4" onClick={known.reload}>
            Check again
          </button>
        </Notice>
      ) : null}
      {problem ? <Notice boxed>{problem}</Notice> : null}
      <div className="flex flex-wrap gap-2">
        <Button
          loading={busy || known.status === "loading"}
          disabled={chosen.length === 0 || known.status === "error"}
          onClick={() => void start()}
        >
          {many
            ? `Find customers for ${chosen.length} ${chosen.length === 1 ? "product" : "products"}`
            : "Yes, find customers"}
        </Button>
        {many ? null : (
          <Button
            variant="quiet"
            disabled={busy}
            onClick={() => {
              setProblem(null);
              setSites([]);
            }}
          >
            Use another website
          </Button>
        )}
        {many || backLabel ? (
          <Button variant="ghost" disabled={busy} onClick={onBack}>
            {backLabel ?? "Back"}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
