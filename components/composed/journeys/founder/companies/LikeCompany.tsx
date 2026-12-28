"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import type { ProductRef } from "@/lib/data/founder";
import { searchForLike, useAction } from "@/lib/data/founder-search-controls";
import { exampleProblem } from "@/lib/founder/search-controls";

/** Starts a search from a company the founder would love to have. */
export function LikeCompany({ target }: { target: ProductRef }) {
  const [company, setCompany] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const { run, busy, error } = useAction();

  function submit(event: FormEvent) {
    event.preventDefault();
    const found = exampleProblem(company);
    setProblem(found);
    if (!found) void run(() => searchForLike(target, company.trim()));
  }

  return (
    <form onSubmit={submit} className="mt-5" noValidate>
      <label htmlFor="like-company" className="block text-sm font-sans-semibold text-ink">
        Find companies like one you would love to have
      </label>
      <p className="mb-2 text-sm text-ink-muted">We search again, about 2 to 3 minutes.</p>
      <div className="flex flex-wrap gap-2">
        <Input
          id="like-company"
          className="min-w-0 flex-1 max-sm:min-h-11"
          value={company}
          maxLength={200}
          placeholder="For example: Larkspur Hotels"
          onChange={(event) => setCompany(event.target.value)}
        />
        <Button type="submit" size="sm" className="max-sm:min-h-11" loading={busy}>
          Find companies like it
        </Button>
      </div>
      {problem || error ? <Notice className="mt-2">{problem ?? error}</Notice> : null}
    </form>
  );
}
