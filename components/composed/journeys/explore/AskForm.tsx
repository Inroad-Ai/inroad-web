"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { askQuestion } from "@/lib/data/explore";

export function AskForm() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [miss, setMiss] = useState<{ asked: string; covered: string[] } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  return (
    <>
      <form
        className="mb-8 flex max-w-3xl flex-wrap gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const asked = text.trim();
          setFailed(null);
          if (asked.length < 2) {
            setMiss({ asked: "", covered: [] });
            return;
          }
          setBusy(true);
          try {
            const answer = await askQuestion(asked);
            if ("href" in answer) router.push(answer.href);
            else setMiss({ asked, covered: answer.covered });
          } catch (caught) {
            setFailed(caught instanceof Error ? caught.message : "Something went wrong.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <label htmlFor="explore-q" className="sr-only">
          What do you want to understand
        </label>
        <Input
          id="explore-q"
          className="min-w-0 flex-1"
          value={text}
          maxLength={300}
          onChange={(e) => {
            setText(e.target.value);
            setMiss(null);
          }}
          placeholder="Who is working on cheaper energy storage, and is anyone hiring software people?"
        />
        <Button type="submit" disabled={busy}>
          Ask
        </Button>
      </form>
      {miss ? (
        <Notice tone="neutral" boxed className="mb-6 max-w-3xl">
          {miss.asked === ""
            ? "Type a few words first, or pick one of the industries below."
            : `We do not cover "${miss.asked}" yet. Pick one of the industries below.`}
        </Notice>
      ) : null}
      {failed ? (
        <Notice boxed className="mb-6 max-w-3xl">
          {failed}
        </Notice>
      ) : null}
    </>
  );
}
