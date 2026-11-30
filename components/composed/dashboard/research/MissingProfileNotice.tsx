import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";

/** Shown when a scan cannot start because the account has no profile. */
export function MissingProfileNotice({ className = "" }: { className?: string }) {
  return (
    <Notice className={className}>
      We need your profile to find companies that fit.{" "}
      <TextLink href="/profile">Add your profile</TextLink>
    </Notice>
  );
}
