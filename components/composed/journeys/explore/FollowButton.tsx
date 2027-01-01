"use client";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";

import { useFollows } from "./hooks";

export function FollowButton({
  id,
  name,
  kind = "person",
  href,
}: {
  id: string;
  name: string;
  kind?: "person" | "community";
  href: string;
}) {
  const { isFollowing, toggle, failedFor } = useFollows();
  const on = isFollowing(id);
  const failed = failedFor(id, kind);
  const button = (
    <Button
      variant={on ? "quiet" : "primary"}
      size="xs"
      aria-pressed={on}
      aria-label={`${on ? "Unfollow" : "Follow"} ${name}`}
      icon={on ? <Ic n="check" size="s" /> : undefined}
      onClick={() => toggle(id, name, kind, href)}
    >
      {on ? "Following" : "Follow"}
    </Button>
  );
  if (!failed) return button;
  return (
    <div className="flex flex-col items-end gap-1">
      {button}
      <Notice size="xs">
        {failed === "full"
          ? "Your saved list is full. Remove some to follow more."
          : `Could not ${failed === "save" ? "follow" : "unfollow"} ${name}. Try again.`}
      </Notice>
    </div>
  );
}
