"use client";

import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { ProgressBar } from "@/components/ui/ProgressBar";
import {
  saveFounderProduct,
  useFounderProduct,
  useFounderSearch,
  useProductRead,
  type ProductRef,
} from "@/lib/data/founder";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { useAction } from "@/lib/data/founder-search-controls";
import { campaignsOf, percent, suggestedCampaigns } from "@/lib/founder/campaigns";
import { isSearching } from "@/lib/founder/live";
import { formFrom, intentFrom, withDefaults } from "@/lib/founder/product";
import { segmentTypes } from "@/lib/founder/site-read";

import { LoadingRows, ProductGate } from "../live/GoalGate";
import { SearchAgain } from "../live/SearchAgain";
import { CampaignCard, SuggestedCampaign } from "../shared/CampaignCard";

const TITLE = "Campaigns";

function Campaigns({ target }: { target: ProductRef }) {
  const product = useFounderProduct(target);
  const search = useFounderSearch(target);
  const contacts = useFounderContacts(target.goalId);
  const read = useProductRead(target);
  const add = useAction();

  if (product.status === "error" || search.status === "error") {
    return (
      <ErrorBlock
        what="your campaigns"
        onRetry={() => {
          product.reload();
          search.reload();
        }}
      />
    );
  }
  if (product.status !== "ready" || search.status !== "ready") {
    return <LoadingRows label="Loading your campaigns" />;
  }

  const run = search.data;
  const intent = product.data;
  const customers = run?.customers ?? [];
  const campaigns = campaignsOf(
    intent.customer_types,
    customers,
    contacts.status === "ready" ? contacts.data : [],
    target.productId,
  ).sort((a, b) => b.companies.length - a.companies.length);
  const found = read.status === "ready" ? (read.data?.product ?? null) : null;
  const suggested = suggestedCampaigns(found, intent.customer_types);
  const unused = campaigns.filter((campaign) => !campaign.companies.length).length;
  const best = campaigns.find((campaign) => campaign.reachable > campaign.sent);

  async function addCampaign(name: string) {
    if (!found) return;
    const form = formFrom(intent);
    const type = segmentTypes(found).find((each) => each.name === name);
    if (!type) return;
    await add.run(() =>
      saveFounderProduct(
        target,
        intentFrom(withDefaults({ ...form, customerTypes: [...form.customerTypes, type] })),
      ),
    );
  }

  return (
    <>
      <PageHeader
        title={TITLE}
        icon="flag"
        info="One for each kind of customer. Each has its own companies, people and message."
        actions={
          <>
            <Button href="/product?tab=details" size="sm" variant="quiet">
              Change campaigns
            </Button>
            <SearchAgain target={target} />
          </>
        }
      />
      {campaigns.length === 0 ? (
        <EmptyBlock
          title="No campaigns yet"
          action={
            <Button href="/product?tab=details" size="sm">
              Say who buys it
            </Button>
          }
        >
          A campaign is one kind of customer. Say who buys your product and we plan the first one.
        </EmptyBlock>
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-main-side">
          <ul className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {campaigns.map((campaign, index) => (
              <li
                key={campaign.type.id}
                className="min-w-0 animate-fade-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CampaignCard
                  campaign={campaign}
                  searching={run !== null && isSearching(run)}
                  href={`/companies?campaign=${encodeURIComponent(campaign.type.id)}`}
                />
              </li>
            ))}
          </ul>
          <aside className="grid min-w-0 grid-cols-1 gap-4">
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
            {customers.length ? (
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
                      busy={add.busy}
                      onAdd={() => void addCampaign(segment.name)}
                    />
                  ))}
                </div>
                {add.error ? <Notice boxed>{add.error}</Notice> : null}
              </Panel>
            ) : null}
          </aside>
        </div>
      )}
    </>
  );
}

export function CampaignsPage() {
  return (
    <ProductGate title={TITLE}>
      {(target) => <Campaigns key={target.productId} target={target} />}
    </ProductGate>
  );
}
