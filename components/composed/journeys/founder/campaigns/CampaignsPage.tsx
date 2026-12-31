"use client";

import { useState } from "react";

import { ListPage } from "@/components/composed/screen/ListPage";
import { NoMatch } from "@/components/composed/screen/NoMatch";
import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { CardGrid } from "@/components/ui/CardGrid";
import { ListTools } from "@/components/ui/ListTools";
import { usePagination } from "@/hooks/usePagination";
import {
  saveFounderProduct,
  useFounderProduct,
  useFounderSearch,
  useProductRead,
  type ProductRef,
} from "@/lib/data/founder";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { useAction } from "@/lib/data/founder-search-controls";
import { campaignsOf, suggestedCampaigns } from "@/lib/founder/campaigns";
import { isSearching } from "@/lib/founder/live";
import { wholeSearch } from "@/lib/founder/more";
import { formFrom, intentFrom, withDefaults } from "@/lib/founder/product";
import { segmentTypes } from "@/lib/founder/site-read";
import { matchesWords } from "@/lib/data/list-search";
import { CARDS_PAGE, needsTools } from "@/lib/list-page";

import { LoadingRows, ProductGate } from "../live/GoalGate";
import { SearchAgain } from "../live/SearchAgain";
import { CampaignCard } from "../shared/CampaignCard";
import { CampaignsAside } from "./CampaignsAside";

const TITLE = "Campaigns";

function Campaigns({ target }: { target: ProductRef }) {
  const product = useFounderProduct(target);
  const search = useFounderSearch(target);
  const contacts = useFounderContacts(target.goalId);
  const read = useProductRead(target);
  const add = useAction();
  const [query, setQuery] = useState("");
  const run = search.status === "ready" ? wholeSearch(search.data) : null;
  const customers = run?.customers ?? [];
  const campaigns = campaignsOf(
    product.status === "ready" ? product.data.customer_types : [],
    customers,
    contacts.status === "ready" ? contacts.data : [],
    target.productId,
  ).sort((a, b) => b.companies.length - a.companies.length);
  const shown = campaigns.filter(({ type }) => matchesWords(query, [type.name, type.description]));
  const pages = usePagination(shown, CARDS_PAGE, query);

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

  const intent = product.data;
  const found = read.status === "ready" ? (read.data?.product ?? null) : null;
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
    <ListPage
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
      summary={
        campaigns.length
          ? `${campaigns.length} ${campaigns.length === 1 ? "campaign" : "campaigns"}`
          : undefined
      }
      tools={
        needsTools(campaigns.length) ? (
          <ListTools find={{ label: "Search campaigns", value: query, onChange: setQuery }} />
        ) : null
      }
      pages={pages}
      aside={
        campaigns.length ? (
          <CampaignsAside
            campaigns={campaigns}
            total={customers.length}
            suggested={suggestedCampaigns(found, intent.customer_types)}
            adding={add.busy}
            error={add.error}
            onAdd={(name) => void addCampaign(name)}
          />
        ) : null
      }
    >
      {shown.length ? (
        <CardGrid items={pages.pageItems} keyOf={(campaign) => campaign.type.id}>
          {(campaign) => (
            <CampaignCard
              campaign={campaign}
              searching={run !== null && isSearching(run)}
              href={`/companies?campaign=${encodeURIComponent(campaign.type.id)}`}
            />
          )}
        </CardGrid>
      ) : campaigns.length ? (
        <NoMatch total={campaigns.length} many="campaigns" onClear={() => setQuery("")} />
      ) : (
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
      )}
    </ListPage>
  );
}

export function CampaignsPage() {
  return (
    <ProductGate title={TITLE}>
      {(target) => <Campaigns key={target.productId} target={target} />}
    </ProductGate>
  );
}
