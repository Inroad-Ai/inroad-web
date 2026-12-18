"use client";

import { useRouter } from "next/navigation";

import { Ic } from "@/components/ui/kit";
import { Menu, type MenuItem } from "@/components/ui/Menu";
import { productName, useProductChoice } from "@/lib/data/founder";
import { useGoals } from "@/lib/workspace/goals";

/** The founder's products, with a tick on the one every founder page shows. */
export function ProductMenu() {
  const router = useRouter();
  const { active } = useGoals();
  const goalId = active?.journey === "founder" ? active.id : null;
  const { items, current, max, select } = useProductChoice(goalId);
  if (!goalId) return null;

  const products: MenuItem[] = items.map((item) => ({
    key: item.id,
    label: (
      <>
        <span className="w-4 shrink-0">
          {item.id === current?.id ? <Ic n="check" size="s" /> : null}
        </span>
        <span className="min-w-0 flex-1 truncate">{productName(item.intent)}</span>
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
            onSelect: () => router.push("/product"),
          },
        ]
      : []),
    {
      key: "add",
      disabled: max > 0 && items.length >= max,
      label: (
        <>
          <Ic n="plus" size="s" />
          <span className="flex-1">Add a product</span>
        </>
      ),
      onSelect: () => router.push("/product/new"),
    },
  ];

  return (
    <Menu
      label="Product on screen"
      align="right"
      size="md"
      items={[...products, ...actions]}
      trigger={
        <>
          <Ic n="layers" size="s" />
          <span className="max-w-xs truncate font-sans-semibold text-ink">
            {current ? productName(current.intent) : "Add a product"}
          </span>
          <Ic n="chevd" size="s" />
        </>
      }
    />
  );
}
