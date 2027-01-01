"use client";

import { useState, type ReactNode } from "react";

import { useAsk } from "@/components/composed/ask/AskProvider";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import { saveProfile, type Profile } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { FEATURES } from "@/lib/features";
import { toUpsert } from "@/lib/profile";
import { cityAndCountry } from "@/lib/profile/city";
import { safeHref } from "@/lib/safe-href";

import type { FormState } from "./profile-form-state";

const ASK =
  "Help me complete my profile. Look up what you can find about me, then ask me for the rest.";

const LINKS = [
  ["linkedinUrl", "LinkedIn"],
  ["githubUrl", "GitHub"],
  ["portfolioUrl", "Website"],
  ["xUrl", "X"],
] as const;

export function ProfileHeader({
  form,
  profile,
  onSaved,
  children,
}: {
  form: FormState;
  profile: Profile | null;
  onSaved: (profile: Profile) => void;
  /** The page's own controls, beside Ask. */
  children: ReactNode;
}) {
  const ask = useAsk();
  const [error, setError] = useState<string | null>(null);
  const name = `${form.firstName} ${form.lastName}`.trim();
  const place = cityAndCountry(form.location);
  const role = [form.headline, form.company].filter((part) => part.trim()).join(" · ");
  const links = LINKS.flatMap(([field, label]) => {
    const href = safeHref(form[field]);
    return href ? [{ href, label }] : [];
  });

  async function removePhoto() {
    if (!profile) return;
    setError(null);
    try {
      const token = await requireAccessToken();
      onSaved(await saveProfile(toUpsert(profile, { photo_url: null }), token));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not remove the picture.");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-start gap-4">
        <Avatar name={name || "You"} size="xl" src={profile?.photo_url} />
        <div className="min-w-0 flex-1 basis-56 break-words">
          <h2 className="text-xl font-sans-semibold text-ink">{name || "Your profile"}</h2>
          <p className="mt-1 text-sm text-ink">{role || "Add a headline so people know you."}</p>
          {place ? <p className="mt-1 text-sm text-ink-muted">{place}</p> : null}
          {links.length > 0 ? (
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm max-sm:mt-0 max-sm:gap-y-0">
              {links.map((link) => (
                <li key={link.label} className="max-sm:flex max-sm:min-h-11 max-sm:items-center">
                  <TextLink href={link.href} external className="max-sm:py-3">
                    {link.label}
                  </TextLink>
                </li>
              ))}
            </ul>
          ) : null}
          {profile?.photo_url ? (
            <Button
              size="xs"
              variant="ghost"
              className="mt-2 -ml-2.5 max-sm:h-11"
              onClick={removePhoto}
            >
              Remove picture
            </Button>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2 max-sm:w-full">
          {FEATURES.askInroad ? (
            <Button
              size="sm"
              variant="quiet"
              className="border-solid max-sm:h-11 max-sm:flex-auto"
              onClick={() => ask.show(ASK)}
            >
              Complete it with Ask IntroLee
            </Button>
          ) : null}
          {children}
        </div>
      </div>
      {error ? <Notice className="mt-2">{error}</Notice> : null}
    </div>
  );
}
