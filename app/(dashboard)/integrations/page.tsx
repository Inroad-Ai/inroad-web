import { redirect } from "next/navigation";

// An account connect lands here with its result in the query, which the settings page reads.
export default async function IntegrationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const query = new URLSearchParams(await searchParams).toString();
  redirect(`/settings${query ? `?${query}` : ""}#connections`);
}
