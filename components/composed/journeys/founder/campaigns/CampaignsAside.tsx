import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { percent, type Campaign, type suggestedCampaigns } from "@/lib/founder/campaigns";

import { SuggestedCampaign } from "../shared/CampaignCard";

/** Which campaign to work on first, how the companies are spread, and what else the website
 * speaks to. */
export function CampaignsAside({
  campaigns,
  total,
  suggested,
  adding,
  error,
  onAdd,
}: {
  campaigns: Campaign[];
  /** Companies in all campaigns together. */
  total: number;
  suggested: ReturnType<typeof suggestedCampaigns>;
  adding: boolean;
  error: string | null;
  onAdd: (name: string) => void;
}) {
  const unused = campaigns.filter((campaign) => !campaign.companies.length).length;
  const best = campaigns.find((campaign) => campaign.reachable > campaign.sent);
  return (
    <>
      {best ? (
        <Panel title="Start here" tone="accent">
          <p className="text-sm text-ink">
            {`${best.type.name}: ${best.reachable - best.sent} ${
              best.reachable - best.sent === 1 ? "company has" : "companies have"
            } an email and no message sent yet.`}
          </p>
          <Button
            href={`/companies?campaign=${encodeURIComponent(best.type.id)}`}
            size="sm"
            className="mt-3"
            icon={<Ic n="mail" />}
          >
            Write to them
          </Button>
        </Panel>
      ) : null}
      {total ? (
        <Panel title="Where your companies are">
          <ul className="grid grid-cols-1 gap-3 text-sm">
            {campaigns.map((campaign) => (
              <li key={campaign.type.id} className="min-w-0">
                <p className="flex justify-between gap-3">
                  <span className="min-w-0 truncate text-ink">{campaign.type.name}</span>
                  <span className="shrink-0 tabular-nums text-ink-muted">
                    {`${campaign.companies.length} (${percent(campaign.share)})`}
                  </span>
                </p>
                <ProgressBar value={campaign.share} className="mt-1.5" />
              </li>
            ))}
          </ul>
          {unused ? (
            <p className="mt-3 text-xs text-ink-muted">
              {`${unused} found nobody yet. Use words a buyer would use, then search again.`}
            </p>
          ) : null}
        </Panel>
      ) : null}
      {suggested.length ? (
        <Panel title="More from your website">
          <p className="text-sm text-ink-muted">
            Your site also speaks to these. Add one and the next search looks for it.
          </p>
          <div className="divide-y divide-line">
            {suggested.map((segment) => (
              <SuggestedCampaign
                key={segment.name}
                name={segment.name}
                why={segment.why}
                busy={adding}
                onAdd={() => onAdd(segment.name)}
              />
            ))}
          </div>
          {error ? <Notice boxed>{error}</Notice> : null}
        </Panel>
      ) : null}
    </>
  );
}
