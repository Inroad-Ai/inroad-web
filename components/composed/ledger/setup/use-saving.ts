"use client";

import { useCallback, useEffect, useState } from "react";

import { readStorage, writeStorage } from "@/lib/browser-storage";

const KEY = "ledger-preview:check";

/** Whether this browser keeps what we save. It does not in some private windows. */
export function useSaving(): [boolean, () => boolean] {
  const [saving, setSaving] = useState(true);
  const check = useCallback(() => {
    writeStorage(KEY, "yes");
    const works = readStorage(KEY) === "yes";
    setSaving(works);
    return works;
  }, []);
  useEffect(() => {
    check();
  }, [check]);
  return [saving, check];
}
