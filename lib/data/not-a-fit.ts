import { markNotAFit, putBackCompany, type NotAFitBody } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";

import type { ProductRef } from "./founder";
import { invalidate } from "./use-live";

/** The list, the product and anything waiting to go out all change. */
function reload(): void {
  for (const key of ["founder", "review", "scheduled-sends"]) invalidate(key);
}

export async function leaveCompanyOut(target: ProductRef, body: NotAFitBody): Promise<void> {
  await markNotAFit(target.goalId, target.productId, body, await requireAccessToken());
  reload();
}

export async function putCompanyBack(target: ProductRef, name: string): Promise<void> {
  await putBackCompany(target.goalId, target.productId, name, await requireAccessToken());
  reload();
}
