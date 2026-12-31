"use client";

import { useRouter } from "next/navigation";

import { useLaunch } from "@/components/composed/journeys/founder/launch/LaunchProvider";
import { Ic } from "@/components/ui/kit";
import { Menu, type MenuItem } from "@/components/ui/Menu";
import { productName, useProductChoice, useProductRead } from "@/lib/data/founder";
import { productFromGoal, productNameFromGoal } from "@/lib/founder/first-product";
import type { FounderIntent } from "@/lib/founder/product";
import { siteName } from "@/lib/work/work";
import { useGoals } from "@/lib/workspace/goals";

/** A product is named by its site while the site is read, or by the goal's own words. */
function NameUntilRead({
  goalId,
  productId,
  first,
}: {
  goalId: string;
  productId: string;
  first: boolean;
}) {
  const { active } = useGoals();
  const read = useProductRead({ goalId, productId });
  const site = read.status === "ready" ? read.data?.website : null;
  if (site) return siteName(site);
  // The goal was written about the first product, so its words name only that one.
  const told = first ? (active?.text ?? "") : "";
  return productNameFromGoal(told) || productFromGoal(told) || "Your product";
}

function ProductName({
  goalId,
  item,
  first,
}: {
  goalId: string;
  first: boolean;
  item: { id: string; intent: FounderIntent };
}) {
  const name = productName(item.intent, "");
  return name || <NameUntilRead goalId={goalId} productId={item.id} first={first} />;
}

/** The founder's products, with a tick on the one every founder page shows. */
export function ProductMenu({
  align = "right",
  onlySeveral = false,
  onNavigate,
}: {
  align?: "left" | "right";
  /** Draws nothing until there is another product to change to. */
  onlySeveral?: boolean;
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const launch = useLaunch();
  const { active } = useGoals();
  const goalId = active?.journey === "founder" ? active.id : null;
  const { list, items, current, max, select } = useProductChoice(goalId);
  if (!goalId || (onlySeveral && items.length < 2)) return null;
  const go = (path: string) => {
    onNavigate?.();
    router.push(path);
  };

  const products: MenuItem[] = items.map((item) => ({
    key: item.id,
    label: (
      <>
        <span className="w-4 shrink-0">
          {item.id === current?.id ? <Ic n="check" size="s" /> : null}
        </span>
        <span className="min-w-0 flex-1 truncate">
          <ProductName goalId={goalId} item={item} first={item.id === items[0].id} />
        </span>
      </>
    ),
    onSelect: () => select(item.id),
  }));
  const actions: MenuItem[] = [
    ...(current
      ? [
          {
            key: "edit",
            label: (
              <>
                <Ic n="pen" size="s" />
                <span className="flex-1">Edit this product</span>
              </>
            ),
            onSelect: () => go("/product?tab=details"),
          },
        ]
      : []),
    {
      key: "add",
      disabled: max > 0 && items.length >= max,
      label: (
        <>
          <Ic n="plus" size="s" />
          <span className="flex-1">Find customers for another product</span>
        </>
      ),
      onSelect: () => {
        onNavigate?.();
        launch();
      },
    },
  ];

  const menu = (
    <Menu
      label="Product on screen"
      align={align}
      size="md"
      items={[...products, ...actions]}
      trigger={
        <>
          <Ic n="layers" size="s" />
          <span className="max-w-48 truncate font-sans-semibold text-ink">
            {current ? (
              <ProductName goalId={goalId} item={current} first={current.id === items[0].id} />
            ) : list.status === "ready" ? (
              "Add your website"
            ) : (
              "Your product"
            )}
          </span>
          <Ic n="chevd" size="s" />
        </>
      }
    />
  );
  return onlySeveral ? <div className="mb-4 flex">{menu}</div> : menu;
}
