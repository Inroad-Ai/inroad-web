/** Whether there is any way to get a message to someone: an address that has not
 * bounced, or a public profile. "Write" is offered only when this is true. */
export function reachableRow(row: {
  email?: string | null;
  email_status?: string | null;
  linkedin_url?: string | null;
}): boolean {
  return Boolean((row.email && row.email_status !== "bounced") || row.linkedin_url);
}

/** A LinkedIn people search for someone we have no way to reach yet. */
export function linkedInSearch(name: string, company?: string | null): string {
  const words = [name, company].filter(Boolean).join(" ");
  return `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(words)}`;
}
