/** Whether a goal's research is still going, so the page keeps asking for its steps. */
export function researchIsBusy(status: string | undefined): boolean {
  return status === "pending" || status === "running";
}

/** The next step towards someone found for a goal. Their address is looked up on the same
 * screen. A company gives null. */
export function waysToReach(item: {
  person_id?: string | null;
  has_email: boolean;
}): { href: string; label: string } | null {
  if (!item.person_id) return null;
  return {
    href: `/messages/new?person=${item.person_id}`,
    label: item.has_email ? "Write a message" : "Find their email",
  };
}
