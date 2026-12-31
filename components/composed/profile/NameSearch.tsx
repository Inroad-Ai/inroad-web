"use client";

import { DashboardPanel } from "@/components/composed/dashboard/DashboardPanel";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PipelineLoader } from "@/components/ui/PipelineLoader";
import { TextLink } from "@/components/ui/TextLink";
import type { Profile } from "@/lib/api-client/client";
import { sendsLine } from "@/lib/profile-name-search";

import { NameMatchRow } from "./NameMatchRow";
import { useNameSearch } from "./useNameSearch";

/** Pages found by searching the web for the person's name. Others share a name, so
 * each page asks "Is this you?" on its own and there is no way to accept them all. */
export function NameSearch({
  onSaved,
  about = "",
}: {
  onSaved: (profile: Profile) => void;
  /** The company and city on the profile, so a change to them is noticed. */
  about?: string;
}) {
  const { data, doing, error, searched, search, yes, no } = useNameSearch(onSaved, about);
  const maybe = data?.maybe ?? [];
  const confirmed = data?.confirmed ?? [];

  // An extra that may be switched off: it stays out of the way until it has something to show.
  if (!data || (data.status === "off" && maybe.length + confirmed.length === 0)) return null;
  const busy = doing !== null;

  return (
    <DashboardPanel
      id="profile-name-search"
      title="Search the web for your name"
      description="Finds talks, articles and profiles that may be about you. Nothing is added to your profile until you say it is you."
    >
      <div className="space-y-4">
        {data.status === "needs_details" ? (
          <p className="text-sm text-ink-muted">
            Add your company or city to your profile first, so we can tell you apart from others
            with your name.
          </p>
        ) : null}

        {maybe.length > 0 ? (
          <div>
            <h3 className="text-sm font-sans-semibold text-ink">Is this you?</h3>
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {maybe.map((match) => (
                <NameMatchRow key={match.id} match={match}>
                  <Button
                    size="sm"
                    variant="quiet"
                    className="max-sm:flex-1"
                    disabled={busy}
                    onClick={() => yes(match)}
                    aria-label={`Yes, this is me: ${match.title}`}
                  >
                    Yes, this is me
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="max-sm:flex-1"
                    disabled={busy}
                    onClick={() => no(match)}
                    aria-label={`Not me: ${match.title}`}
                  >
                    Not me
                  </Button>
                </NameMatchRow>
              ))}
            </ul>
          </div>
        ) : null}

        {searched && !busy && !error && maybe.length === 0 ? (
          <Notice tone="neutral">
            {confirmed.length > 0
              ? "No new pages to check."
              : "We found no page that clearly matches you."}
          </Notice>
        ) : null}

        {confirmed.length > 0 ? (
          <div>
            <h3 className="text-sm font-sans-semibold text-ink">Pages about you</h3>
            <p className="mt-1 text-sm text-ink-muted">Only you can see this list.</p>
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {confirmed.map((match) => (
                <NameMatchRow key={match.id} match={match}>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busy}
                    onClick={() => no(match)}
                    aria-label={`Remove: ${match.title}`}
                  >
                    Remove
                  </Button>
                </NameMatchRow>
              ))}
            </ul>
          </div>
        ) : null}

        {error ? <Notice>{error}</Notice> : null}
        {doing === "searching" ? (
          <PipelineLoader variant="inline" steps={[]} heading="Looking for pages about you" />
        ) : null}

        {data.status === "ready" ? (
          <div className="space-y-2">
            <Button
              size="sm"
              variant="quiet"
              loading={doing === "searching"}
              disabled={busy}
              onClick={search}
            >
              {searched || maybe.length + confirmed.length > 0 ? "Search again" : "Search my name"}
            </Button>
            <p className="max-w-2xl text-xs leading-relaxed text-ink-muted">
              {sendsLine(data.sends ?? [])} <TextLink href="/privacy#sharing">Privacy</TextLink>
            </p>
          </div>
        ) : null}
      </div>
    </DashboardPanel>
  );
}
