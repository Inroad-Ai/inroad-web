"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import { askQuestion } from "@/lib/data/explore";

export function AskForm() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [miss, setMiss] = useState<{ asked: string; covered: string[] } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  return (
    <Panel>
      <form
        className="flex flex-wrap items-end gap-2"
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
        <label htmlFor="explore-q" className="basis-full text-sm font-sans-semibold text-ink">
          What do you want to understand?
        </label>
        <Input
          id="explore-q"
          className="min-w-0 flex-1 basis-56"
          value={text}
          maxLength={300}
          onChange={(e) => {
            setText(e.target.value);
            setMiss(null);
          }}
          placeholder="Who is working on cheaper energy storage, and is anyone hiring software people?"
        />
        <Button type="submit" loading={busy}>
          Ask
        </Button>
      </form>
      {miss ? (
        <Notice tone="neutral" boxed className="mt-3">
          {miss.asked === "" ? (
            "Type a few words first, or pick one of the industries on this page."
          ) : (
            <>
              No ready industry answers &ldquo;{miss.asked}&rdquo; yet.{" "}
              <TextLink href="/explore">Search for its industry</TextLink> and we prepare it.
            </>
          )}
        </Notice>
      ) : null}
      {failed ? (
        <Notice boxed className="mt-3">
          {failed}
        </Notice>
      ) : null}
    </Panel>
  );
}
