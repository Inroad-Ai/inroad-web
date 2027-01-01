"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import type { FounderCheck } from "@/lib/api-client/founder-fit";
import { ownCheck, wordsFrom } from "@/lib/founder/fit";

/** A check in the founder's own words. */
export function AddCheck({
  checks,
  onAdd,
}: {
  checks: FounderCheck[];
  onAdd: (check: FounderCheck) => void;
}) {
  const [label, setLabel] = useState("");
  const [words, setWords] = useState("");
  const [kind, setKind] = useState<"mentions" | "avoid">("mentions");
  const [missing, setMissing] = useState(false);

  function add(event: FormEvent) {
    event.preventDefault();
    const found = wordsFrom(words);
    if (!label.trim() || !found.length) {
      setMissing(true);
      return;
    }
    setMissing(false);
    setLabel("");
    setWords("");
    onAdd(ownCheck(checks, label, found, kind));
  }

  return (
    <form onSubmit={add} className="grid gap-2 border-t border-line pt-3">
      <p className="text-sm font-sans-semibold text-ink">Add your own check</p>
      <Input
        aria-label="Name of the check"
        placeholder="For example: has a support chat"
        value={label}
        maxLength={80}
        onChange={(event) => setLabel(event.target.value)}
      />
      <Input
        aria-label="Words to look for, with commas between them"
        placeholder="Words to look for: live chat, support chat"
        value={words}
        onChange={(event) => setWords(event.target.value)}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Select
          aria-label="What the words mean"
          value={kind}
          onChange={(event) => setKind(event.target.value as "mentions" | "avoid")}
        >
          <option value="mentions">They should say this</option>
          <option value="avoid">They should not say this</option>
        </Select>
        <Button type="submit" size="sm" variant="quiet">
          Add check
        </Button>
      </div>
      {missing ? <Notice boxed>Give the check a name and at least one word.</Notice> : null}
    </form>
  );
}
