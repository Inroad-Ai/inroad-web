import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import type { ExploreCommunity } from "@/lib/data/explore";
import { safeHref } from "@/lib/safe-href";

import { FollowButton } from "./FollowButton";

export function Communities({
  communities,
  slug,
}: {
  communities: readonly ExploreCommunity[];
  slug: string;
}) {
  return (
    <Panel title="Communities">
      {communities.length === 0 ? (
        <p className="text-sm text-ink-muted">No community picked for this industry yet.</p>
      ) : (
        <ul>
          {communities.map((c) => {
            const link = safeHref(c.url);
            return (
              <li
                key={c.id}
                className="flex items-start justify-between gap-3 border-t border-line py-3 text-sm first:border-t-0"
              >
                <div className="min-w-0">
                  {link ? (
                    <TextLink href={link} external>
                      {c.name}
                    </TextLink>
                  ) : (
                    <span className="text-ink">{c.name}</span>
                  )}
                  <p className="text-ink-muted">{c.why.text}</p>
                </div>
                <FollowButton
                  id={c.id}
                  name={c.name}
                  kind="community"
                  href={`/explore/${slug}/people`}
                />
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
