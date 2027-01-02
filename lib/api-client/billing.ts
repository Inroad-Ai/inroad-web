import { apiClient, authHeaders, unwrap } from "./client";
import type { components } from "./schema";

export type Billing = components["schemas"]["BillingOut"];
export type Offer = components["schemas"]["OfferOut"];

const UNREACHABLE = "Payments are not available right now. Try again in a few minutes.";

export async function fetchBilling(accessToken: string, signal?: AbortSignal): Promise<Billing> {
  const result = await apiClient.GET("/api/billing", {
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, UNREACHABLE);
}

/** The address of Polar's checkout page for a plan or a pack. */
export async function startCheckout(item: Offer["item"], accessToken: string): Promise<string> {
  const result = await apiClient.POST("/api/billing/checkout", {
    headers: authHeaders(accessToken),
    body: { item },
  });
  return unwrap(result, UNREACHABLE).url;
}

/** The address of Polar's page to cancel, change the card and see invoices. */
export async function openPortal(accessToken: string): Promise<string> {
  const result = await apiClient.POST("/api/billing/portal", {
    headers: authHeaders(accessToken),
  });
  return unwrap(result, UNREACHABLE).url;
}
