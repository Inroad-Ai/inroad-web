"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Provenance } from "@/components/ui/Provenance";
import { readIndustry, startIndustry, type IndustryMap } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { safeHref } from "@/lib/safe-href";

const POLL_MS = 2_500;

function List({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-serif text-xl text-ink">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Nothing({ children }: { children: React.ReactNode }) {
  return <p className="rounded-md border border-line p-4 text-sm text-ink-muted">{children}</p>;
}

function CompanySite({ name, domain }: { name: string; domain: string }) {
  const href = safeHref(`https://${domain}`);
  if (!href) return <span className="text-ink">{name}</span>;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-ink underline underline-offset-4"
    >
      {name}
    </a>
  );
}

function Result({ map }: { map: IndustryMap }) {
  if (!map.companies.length && !map.roles.length) {
    return (
      <Nothing>
        We hold nothing on &ldquo;{map.industry}&rdquo; yet. Try a broader word, such as the product
        or the kind of company.
      </Nothing>
    );
  }
  return (
    <div className="space-y-8">
      {map.primer ? (
        <section className="rounded-md bg-surface-raised p-4">
          <h2 className="flex flex-wrap items-center gap-2 font-sans-semibold text-ink">
            IntroLee&apos;s read <Provenance kind="inferred" />
          </h2>
          <p className="mt-2 text-sm text-ink">{map.primer}</p>
          <p className="mt-1 text-xs text-ink-muted">
            Written from the lists below only. A read, not a fact.
          </p>
        </section>
      ) : null}
      <List title="Kinds of company">
        <ul className="divide-y divide-line rounded-md border border-line">
          {map.sub_areas.map((s) => (
            <li key={s.name} className="flex justify-between p-4 text-sm">
              <span className="text-ink">{s.name}</span>
              <span className="text-ink-muted">{s.count} companies</span>
            </li>
          ))}
        </ul>
      </List>
      <List title="Roles they hire for">
        {map.roles.length ? (
          <ul className="divide-y divide-line rounded-md border border-line">
            {map.roles.map((r) => (
              <li key={r.title} className="flex justify-between p-4 text-sm">
                <span className="text-ink">{r.title}</span>
                <span className="text-ink-muted">{r.count} open</span>
              </li>
            ))}
          </ul>
        ) : (
          <Nothing>No open roles in our data right now.</Nothing>
        )}
      </List>
      <List title="Companies">
        <ul className="divide-y divide-line rounded-md border border-line">
          {map.companies.slice(0, 15).map((c) => (
            <li key={c.domain} className="flex flex-wrap justify-between gap-2 p-4 text-sm">
              <CompanySite name={c.name} domain={c.domain} />
              <span className="text-ink-muted">
                {[c.country, c.open_jobs ? `${c.open_jobs} open roles` : null]
                  .filter(Boolean)
                  .join(", ")}
              </span>
            </li>
          ))}
        </ul>
      </List>
      <List title="Funding news">
        {map.movement.length ? (
          <ul className="divide-y divide-line rounded-md border border-line">
            {map.movement.map((m) => (
              <li key={`${m.company}-${m.date}`} className="p-4 text-sm text-ink">
                {m.company}: {m.text}
                {m.amount_usd ? `, $${m.amount_usd.toLocaleString()}` : ""}
                <span className="ml-2 text-xs text-ink-muted">{m.date}</span>
              </li>
            ))}
          </ul>
        ) : (
          <Nothing>No funding news for these companies in our data yet.</Nothing>
        )}
      </List>
      {map.investors.length ? (
        <List title="Investors">
          <ul className="divide-y divide-line rounded-md border border-line">
            {map.investors.map((i) => (
              <li key={i.name} className="p-4 text-sm">
                <span className="font-sans-semibold text-ink">{i.name}</span>
                <span className="text-ink-muted"> backs {i.backs.join(", ")}</span>
              </li>
            ))}
          </ul>
        </List>
      ) : null}
    </div>
  );
}

type Phase =
  { name: "idle" } | { name: "running" } | { name: "failed" } | { name: "done"; map: IndustryMap };

/** Name an industry, a product or a problem; we read what our own data holds on it. */
export function LiveExplore() {
  const router = useRouter();
  const asked = useSearchParams().get("q") ?? "";
  const [text, setText] = useState(asked);
  const [phase, setPhase] = useState<Phase>({ name: "idle" });

  useEffect(() => {
    const query = asked.trim();
    if (query.length < 2) return;
    let stop = false;
    setPhase({ name: "running" });
    void (async () => {
      try {
        let job = await startIndustry(query, await requireAccessToken());
        while (!stop && job.status === "running" && job.job_id) {
          await new Promise((r) => setTimeout(r, POLL_MS));
          job = await readIndustry(job.job_id, await requireAccessToken());
        }
        if (stop) return;
        setPhase(job.result ? { name: "done", map: job.result } : { name: "failed" });
      } catch {
        if (!stop) setPhase({ name: "failed" });
      }
    })();
    return () => {
      stop = true;
    };
  }, [asked]);

  return (
    <Screen>
      <PageTitle
        title="What do you want to understand?"
        sub="Name an industry, a product or a problem. We read what our own company data holds on it."
      />
      <form
        className="mb-6 flex max-w-2xl flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim().length >= 2)
            router.push(`/explore/map?q=${encodeURIComponent(text.trim())}`);
        }}
      >
        <label htmlFor="explore-q" className="sr-only">
          What do you want to understand
        </label>
        <Input
          id="explore-q"
          className="min-w-0 flex-1"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="For example: batteries, grid storage, clinics"
        />
        <Button type="submit" disabled={text.trim().length < 2}>
          Find
        </Button>
      </form>
      {phase.name === "running" ? (
        <p role="status" className="text-sm text-ink-muted">
          Reading our company data on &ldquo;{asked}&rdquo;. This takes about 20 seconds.
        </p>
      ) : phase.name === "failed" ? (
        <p role="alert" className="text-sm text-danger">
          Could not read that. Try again in a moment.
        </p>
      ) : phase.name === "done" ? (
        <Result map={phase.map} />
      ) : null}
    </Screen>
  );
}
