"use client";

import { useCallback, useEffect, useState } from "react";

import {
  enrichPerson,
  fetchCompany,
  fetchPerson,
  updatePersonStage,
} from "@/lib/api-client/client";
import { ensureValidAccessToken } from "@/lib/auth-native/browser";
import { enrichErrorMessage, enrichResultMessage, type EnrichMessage } from "@/lib/enrich";
import type { CompanyDetail, PersonDetail, PersonStage } from "@/lib/types";

import { useOutcomeAction } from "../people/useOutcomeAction";

const SESSION_EXPIRED = "Your session expired. Sign in again to see this contact.";

const PROVIDER_LABEL: Record<string, string> = {
  apollo: "Apollo.io",
  hunter: "Hunter.io",
};

/** enrich_person tags `source` with "+<provider>" for whichever connector
 * actually found the match (see people_records.enrich_person) - this reads
 * that back out for display rather than the backend returning it as a
 * separate field. */
function providerLabelFromSource(source: string | null | undefined): string | null {
  const tag = source?.split("+").pop();
  return tag ? (PROVIDER_LABEL[tag] ?? null) : null;
}

function providerLabelFromProvider(person: { email_provider?: string | null }): string | null {
  return person.email_provider ? (PROVIDER_LABEL[person.email_provider] ?? null) : null;
}

export type StatusMessage = EnrichMessage;

type LoadState = "loading" | "error" | "ready";

export function useContactPerson(personId: string) {
  const [detail, setDetail] = useState<PersonDetail | null>(null);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [loadError, setLoadError] = useState("");
  const [moving, setMoving] = useState(false);
  const [moveError, setMoveError] = useState("");
  const [enriching, setEnriching] = useState(false);
  const [enrichMessage, setEnrichMessage] = useState<StatusMessage | null>(null);
  // The company's picks and why it has them: context for the profile, loaded
  // after the person so the page never waits on it.
  const [company, setCompany] = useState<CompanyDetail | null>(null);

  const accessToken = useCallback(async () => {
    const token = await ensureValidAccessToken();
    if (!token) throw new Error(SESSION_EXPIRED);
    return token;
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const token = await accessToken();
        setDetail(await fetchPerson(personId, token, controller.signal));
        setLoadState("ready");
      } catch (err) {
        if (controller.signal.aborted) return;
        setLoadError(err instanceof Error ? err.message : "Could not load this contact.");
        setLoadState("error");
      }
    }

    load();
    return () => controller.abort();
  }, [personId, accessToken]);

  const companyId = detail?.company_id;

  const loadCompany = useCallback(
    async (signal?: AbortSignal) => {
      if (!companyId) return;
      try {
        setCompany(await fetchCompany(companyId, await accessToken(), signal));
      } catch {
        // The profile is complete without it; the alternatives list just stays empty.
      }
    },
    [companyId, accessToken],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadCompany(controller.signal);
    return () => controller.abort();
  }, [loadCompany]);

  // A wrong person changes the company's picks, so every outcome reloads them.
  const outcome = useOutcomeAction({
    getToken: accessToken,
    onApplied: async (updated) => {
      setDetail((current) => (current === null ? current : { ...current, ...updated }));
      await loadCompany();
    },
  });

  async function moveStage(stage: PersonStage) {
    if (!detail || stage === detail.stage) return;
    setMoving(true);
    setMoveError("");
    try {
      const updated = await updatePersonStage(detail.id, stage, await accessToken());
      setDetail((current) => (current === null ? current : { ...current, ...updated }));
    } catch (err) {
      setMoveError(err instanceof Error ? err.message : "Could not update this contact's stage.");
    } finally {
      setMoving(false);
    }
  }

  async function enrichContact() {
    if (!detail) return;
    setEnriching(true);
    setEnrichMessage(null);
    try {
      const before = detail;
      const updated = await enrichPerson(detail.id, await accessToken());
      setDetail((current) => (current === null ? current : { ...current, ...updated }));
      setEnrichMessage(
        enrichResultMessage(
          before,
          updated,
          providerLabelFromProvider(updated) ?? providerLabelFromSource(updated.source),
        ),
      );
    } catch (err) {
      setEnrichMessage({ text: enrichErrorMessage(err), isError: true });
    } finally {
      setEnriching(false);
    }
  }

  return {
    detail,
    company,
    outcome,
    loadState,
    loadError,
    moving,
    moveError,
    enriching,
    enrichMessage,
    moveStage,
    enrichContact,
  };
}
