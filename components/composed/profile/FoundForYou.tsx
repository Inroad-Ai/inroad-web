"use client";

import { useState } from "react";

import { DashboardPanel } from "@/components/composed/dashboard/DashboardPanel";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { PipelineLoader } from "@/components/ui/PipelineLoader";
import { usePhone } from "@/hooks/useNarrow";
import type { Profile } from "@/lib/api-client/client";
import { addable, foundSources, groupFound } from "@/lib/profile-found";
import { plural } from "@/lib/format";

import { FoundLinkForm } from "./FoundLinkForm";
import { FoundRow } from "./FoundRow";
import { useProfileFound } from "./useProfileFound";

const FIRST_SHOWN = 6;
// On a phone the profile itself starts below this list, so it stays short.
const FIRST_SHOWN_PHONE = 2;

/** Public details about the person, offered for them to add. Nothing is written
 * to the profile until they say so. */
export function FoundForYou({ onSaved }: { onSaved: (profile: Profile) => void }) {
  const found = useProfileFound(onSaved);
  const [all, setAll] = useState(false);
  const { rows, skills } = groupFound(found.items);
  const phone = usePhone();
  const first = phone ? FIRST_SHOWN_PHONE : FIRST_SHOWN;
  const shown = all ? rows : rows.slice(0, first);
  const holdSkills = phone && rows.length > first;
  const more = Math.max(rows.length - first, 0) + (holdSkills ? skills.length : 0);
  const bulk = addable(found.items);
  const looking = found.status === "pending";

  return (
    <DashboardPanel
      id="profile-found"
      title="Found for you"
      description="Public details about you. Nothing is added to your profile until you add it."
      meta={
        bulk.length > 1 ? (
          <Button
            size="sm"
            className="max-sm:h-11"
            disabled={found.busy}
            onClick={() => found.decide({ accept: bulk })}
          >
            Add all {bulk.length} new
          </Button>
        ) : undefined
      }
    >
      {found.loading ? (
        <Skeleton className="h-24 rounded-card" />
      ) : found.loadError ? (
        <Notice>
          {found.loadError}{" "}
          <Button size="xs" variant="ghost" className="max-sm:h-11" onClick={found.reload}>
            Try again
          </Button>
        </Notice>
      ) : (
        <div className="space-y-4">
          {looking ? (
            <PipelineLoader
              variant="inline"
              heading="Looking for public details about you"
              tagline="You can keep editing below."
            />
          ) : null}
          {found.status === "failed" ? (
            <Notice tone="neutral">The last search did not finish. Look again.</Notice>
          ) : null}
          {found.status === "ready" && found.items.length === 0 ? (
            <p className="text-sm text-ink-muted">
              Nothing new to add right now. A link below helps us find more.
            </p>
          ) : null}
          {found.items.length > 0 ? (
            <p className="text-sm text-ink-muted">
              {plural(found.items.length, "detail", "details")} from {foundSources(found.items)}.
              Check they are yours before you add them.
            </p>
          ) : null}

          {shown.length > 0 ? (
            <ul className="divide-y divide-line border-y border-line">
              {shown.map((item) => (
                <FoundRow
                  key={item.id}
                  item={item}
                  busy={found.busy}
                  onAdd={() => found.decide({ accept: [item.id] })}
                  onRefuse={() => found.decide({ dismiss: [item.id] })}
                />
              ))}
            </ul>
          ) : null}
          {more > 0 ? (
            <Button
              size="sm"
              variant="ghost"
              className="max-sm:h-11"
              aria-expanded={all}
              onClick={() => setAll((open) => !open)}
            >
              {all ? "Show fewer" : `Show ${more} more`}
            </Button>
          ) : null}

          {skills.length > 0 && (all || !holdSkills) ? (
            <div>
              <p className="text-xs text-ink-muted">Skills</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <li
                    key={skill.id}
                    className="rounded-full border border-line-strong px-3 py-1 text-sm text-ink"
                  >
                    {skill.value}
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="quiet"
                  className="border-solid max-sm:h-11"
                  disabled={found.busy}
                  onClick={() => found.decide({ accept: skills.map((skill) => skill.id) })}
                >
                  Add these skills
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="max-sm:h-11"
                  disabled={found.busy}
                  onClick={() => found.decide({ dismiss: skills.map((skill) => skill.id) })}
                >
                  Not my skills
                </Button>
              </div>
            </div>
          ) : null}

          {found.error ? <Notice>{found.error}</Notice> : null}
          <FoundLinkForm busy={found.busy} onAdd={found.addLink} />
          {found.status === "ready" || found.status === "failed" ? (
            <Button
              size="sm"
              variant="ghost"
              className="max-sm:h-11"
              disabled={found.busy}
              onClick={found.look}
            >
              Look again
            </Button>
          ) : null}
        </div>
      )}
    </DashboardPanel>
  );
}
