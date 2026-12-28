import { useCallback, useEffect, useRef, useState } from "react";

import { ApiError, attachAskFile } from "@/lib/api-client/client";
import { ensureValidAccessToken } from "@/lib/auth-native/browser";

/** The API's limits, checked here first so a large file is not sent for nothing. */
const MAX_FILES = 5;
const MAX_BYTES = 10 * 1024 * 1024;

export interface AttachedAskFile {
  key: string;
  name: string;
  state: "reading" | "ready" | "failed";
  /** What only part of was read, or why it could not be read. */
  note: string;
  /** What a message sends; set once the file is read. */
  id?: string;
}

/** The files waiting beside a question: each is read as soon as it is chosen. */
export function useAskFiles() {
  const [files, setFiles] = useState<AttachedAskFile[]>([]);
  const [tooMany, setTooMany] = useState(false);
  const reading = useRef(new Map<string, AbortController>());

  useEffect(() => {
    const running = reading.current;
    return () => running.forEach((c) => c.abort());
  }, []);

  const add = useCallback(
    (chosen: File[]) => {
      const room = MAX_FILES - files.length;
      setTooMany(chosen.length > room);
      for (const file of chosen.slice(0, Math.max(0, room))) {
        const key = crypto.randomUUID();
        const settle = (patch: Partial<AttachedAskFile>) =>
          setFiles((prev) => prev.map((f) => (f.key === key ? { ...f, ...patch } : f)));
        const large = file.size > MAX_BYTES;
        setFiles((prev) => [
          ...prev,
          {
            key,
            name: file.name,
            state: large ? "failed" : "reading",
            note: large ? "This file is over 10 MB." : "",
          },
        ]);
        if (large) continue;
        const abort = new AbortController();
        reading.current.set(key, abort);
        void (async () => {
          try {
            const token = await ensureValidAccessToken();
            if (!token) throw new ApiError("Your session expired. Sign in again.", 401);
            const { id, note } = await attachAskFile(file, token, abort.signal);
            settle({ state: "ready", id, note });
          } catch (err) {
            settle({
              state: "failed",
              note:
                err instanceof ApiError ? err.message : "We could not send that file. Try again.",
            });
          } finally {
            reading.current.delete(key);
          }
        })();
      }
    },
    [files.length],
  );

  const remove = useCallback((key: string) => {
    reading.current.get(key)?.abort();
    setTooMany(false);
    setFiles((prev) => prev.filter((f) => f.key !== key));
  }, []);

  const clear = useCallback(() => {
    reading.current.forEach((c) => c.abort());
    setTooMany(false);
    setFiles([]);
  }, []);

  /** Puts read files back beside the question when the message did not go. */
  const restore = useCallback(
    (sent: AttachedAskFile[]) => setFiles((now) => (now.length ? now : sent)),
    [],
  );

  return {
    files,
    tooMany,
    add,
    remove,
    clear,
    restore,
    busy: files.some((f) => f.state === "reading"),
  };
}
