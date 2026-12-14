"use client";

import { saveGoalIntent } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";

import { useLiveGoals } from "./goals";
import type { DataState } from "./types";
import { invalidate } from "./use-live";

export type ProductKind = "software" | "physical" | "service";

export interface Product {
  name: string;
  website: string;
  one_liner: string;
  description: string;
  category: string;
  kind: ProductKind;
}

export interface ProductData {
  goalId: string;
  intent: Record<string, unknown>;
  product: Product | null;
}

const KINDS: readonly string[] = ["software", "physical", "service"];

function read(value: unknown): Product | null {
  if (!value || typeof value !== "object") return null;
  const p = value as Record<string, unknown>;
  const text = (key: string) => (typeof p[key] === "string" ? (p[key] as string) : "");
  return {
    name: text("name"),
    website: text("website"),
    one_liner: text("one_liner"),
    description: text("description"),
    category: text("category"),
    kind: KINDS.includes(text("kind")) ? (text("kind") as ProductKind) : "software",
  };
}

/** The founder goal's product, stored in the goal's details. */
export function useProduct(): DataState<ProductData | null> {
  const { goals, loaded } = useLiveGoals();
  if (!loaded) return { status: "loading" };
  const goal = goals.find((g) => g.journey === "founder" && !g.done);
  if (!goal) return { status: "ready", data: null };
  const intent = goal.intent ?? {};
  return {
    status: "ready",
    data: { goalId: goal.id, intent, product: read(intent.product) },
  };
}

/** Saves the product on the goal and keeps the goal's other details. */
export async function saveProduct(data: ProductData, product: Product): Promise<void> {
  const website = product.website.trim();
  const next = {
    ...data.intent,
    product: {
      name: product.name.trim(),
      one_liner: product.one_liner.trim(),
      description: product.description.trim(),
      category: product.category.trim(),
      kind: product.kind,
      ...(website ? { website } : {}),
    },
  };
  await saveGoalIntent(data.goalId, next, await requireAccessToken());
  invalidate("goals");
}
