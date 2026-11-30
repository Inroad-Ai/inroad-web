"use client";

import { useEffect, useState } from "react";

import { fetchCompanies } from "@/lib/api-client/client";
import { ensureValidAccessToken } from "@/lib/auth-native/browser";

const PAGE_SIZE = 100;

/** Maps domain to company id for the user's most recent companies, so a
 * row can link to an existing brief. Reloads when `version` changes. */
export function useCompanyIdsByDomain(version: number): Map<string, string> {
  const [ids, setIds] = useState<Map<string, string>>(new Map());

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const token = await ensureValidAccessToken();
        if (!token) return;
        const page = await fetchCompanies(
          { sort: "updated_desc", page: 1, pageSize: PAGE_SIZE },
          token,
          controller.signal,
        );
        setIds(new Map(page.items.map((company) => [company.domain.toLowerCase(), company.id])));
      } catch {
        // Without the map every row just offers Research.
      }
    })();
    return () => controller.abort();
  }, [version]);

  return ids;
}
