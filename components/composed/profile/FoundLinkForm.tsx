"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { UrlInput } from "@/components/ui/UrlInput";

/** A page the person points at: their site, GitHub or LinkedIn. */
export function FoundLinkForm({
  busy,
  onAdd,
}: {
  busy: boolean;
  onAdd: (url: string) => Promise<boolean>;
}) {
  const [url, setUrl] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (url.trim() && (await onAdd(url.trim()))) setUrl("");
  }

  return (
    <form onSubmit={submit} noValidate>
      <Field
        label="Add a link about you"
        htmlFor="profile-found-link"
        hint="Your website, portfolio, GitHub or LinkedIn. We read it and show what we find."
      >
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="min-w-0 flex-1">
            <UrlInput
              id="profile-found-link"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://yoursite.com"
            />
          </div>
          <Button
            type="submit"
            variant="quiet"
            className="border-solid max-sm:h-11"
            loading={busy}
            disabled={busy || !url.trim()}
          >
            Read this link
          </Button>
        </div>
      </Field>
    </form>
  );
}
