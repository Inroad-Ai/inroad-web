"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { websiteFrom, websitesIn } from "@/lib/founder/product";

/** Asks for the website when the sentence had none in it. */
export function AskSite({
  onSites,
  onBack,
}: {
  onSites: (sites: string[]) => void;
  onBack: () => void;
}) {
  const [typed, setTyped] = useState("");
  const [wrong, setWrong] = useState(false);
  function submit(event: FormEvent) {
    event.preventDefault();
    const one = websiteFrom(typed);
    const sites = one ? [one] : websitesIn(typed);
    if (sites.length) onSites(sites);
    else setWrong(true);
  }
  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      <Field
        label="What is your product's website?"
        htmlFor="pipeline-site"
        error={wrong ? "Add your product's website, like ledgerly.app." : undefined}
      >
        <Input
          id="pipeline-site"
          autoFocus
          inputMode="url"
          value={typed}
          placeholder="yourproduct.com"
          onChange={(event) => {
            setTyped(event.target.value);
            setWrong(false);
          }}
        />
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Continue</Button>
        <Button type="button" variant="ghost" onClick={onBack}>
          Back
        </Button>
      </div>
    </form>
  );
}
