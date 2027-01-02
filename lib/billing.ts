import type { Billing, Offer } from "@/lib/api-client/billing";

type ActionKey = Billing["actions"][number]["action"];

const ACTIONS: Record<ActionKey, string> = {
  draft: "Message drafts",
  company_research: "Company research",
  job_search: "Job searches",
  customer_search: "Customer searches",
  people_search: "People searches",
  ask_file: "Files and pictures in Ask",
};

const OFFERS: Record<Offer["item"], string> = {
  pro: "Pro",
  pack_small: "Small pack",
  pack_large: "Large pack",
};

export function actionName(action: string): string {
  return ACTIONS[action as ActionKey] ?? action;
}

export function offerName(item: Offer["item"]): string {
  return OFFERS[item];
}

export function price(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export function credits(count: number): string {
  return `${count.toLocaleString("en-US")} ${count === 1 ? "credit" : "credits"}`;
}

export function day(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long" });
}

/** One line on where the plan stands. */
export function planLine(billing: Billing): string {
  const until = billing.period_ends_at ? day(billing.period_ends_at) : null;
  if (!billing.pro) return "You are on Free.";
  if (billing.payment_failed) {
    return "Your last payment did not go through. Update your card to keep Pro.";
  }
  if (billing.cancels_at_period_end) return `Pro ends${until ? ` on ${until}` : " soon"}.`;
  return until ? `You are on Pro. It renews on ${until}.` : "You are on Pro.";
}

/** What an action costs the person: free uses first, then credits. */
export function actionLine(action: Billing["actions"][number]): string {
  if (action.needs_pro) return "Part of Pro";
  if (action.credits === 0) return "Free";
  const each = `${credits(action.credits)} each`;
  if (action.free_limit === 0) return each;
  const left = Math.max(0, action.free_limit - action.free_used);
  return `${left} of ${action.free_limit} free left, then ${each}`;
}

/** What the person had when they left for the checkout page. */
export interface Before {
  balance: number;
  lots: number;
}

/** Whether what was bought is there. Polar can tell the server before the browser is back, so
 * this compares with what was there before the checkout, not with the first look after it. */
export function hasArrived(item: string, before: Before, now: Billing): boolean {
  if (item === "pro") return now.pro && now.balance > 0;
  return now.lots.length > before.lots || now.balance > before.balance;
}
