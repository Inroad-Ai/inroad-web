/** Whether a goal's research is still going, so the page keeps asking for its steps. */
export function researchIsBusy(status: string | undefined): boolean {
  return status === "pending" || status === "running";
}

/** How the person can write to someone found for their goal, or why not yet. A company gives
 * null. */
export function waysToReach(item: {
  person_id?: string | null;
  has_email: boolean;
}): { href: string } | { note: string } | null {
  if (!item.person_id) return null;
  if (!item.has_email) return { note: "No public email found" };
  return { href: `/messages/new?person=${item.person_id}` };
}
