"use client";

import { useEffect, useRef, useState } from "react";

import { suggestOnboarding } from "@/lib/api-client/client";
import {
  ASKED_ON_OPEN,
  SUGGEST_DELAY_MS,
  suggestCaller,
  type SuggestBody,
  type SuggestField,
  type Suggestion,
} from "@/lib/onboarding/suggest";

/** The API's suggestions for one question. Asked when `body` changes, after typing pauses,
 * and right away on open for the fields in `ASKED_ON_OPEN`. Null until an answer comes; an
 * empty list when the API had none or failed. */
export function useSuggestions(
  token: string | null,
  field: SuggestField,
  body: SuggestBody | null,
): Suggestion[] | null {
  const onOpen = ASKED_ON_OPEN.includes(field);
  const [items, setItems] = useState<Suggestion[] | null>(null);
  const [caller] = useState(() => suggestCaller(setItems));
  // The body last asked for: null before the first run, "" after a call was cut short.
  const seen = useRef<string | null>(null);
  const key = body ? JSON.stringify(body) : "";

  useEffect(() => {
    if (!token || key === seen.current) return;
    const opening = seen.current === null;
    seen.current = key;
    if (!key) {
      caller.stop();
      setItems(null);
      return;
    }
    if (opening && !onOpen) return;
    const asked = JSON.parse(key) as SuggestBody;
    caller.ask((signal) => suggestOnboarding(asked, token, signal), opening ? 0 : SUGGEST_DELAY_MS);
    return () => {
      // Cut short by a newer body or by leaving the screen: ask again if it comes back.
      if (caller.stop()) seen.current = "";
    };
  }, [caller, key, onOpen, token]);

  return items;
}
