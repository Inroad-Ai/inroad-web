import { fetchProfile, saveProfile, startMatchRun } from "@/lib/api-client/client";
import { invalidate } from "@/lib/data/use-live";
import type { NudgeAction } from "@/lib/types/pipeline";

import { toFormState, toProfileUpsert } from "../profile/profile-form-state";

const PROFILE_PART: Partial<Record<NudgeAction, { label: string }>> = {
  add_where: { label: "Add where you work" },
  open_relocation: { label: "Open to relocation" },
  pick_regions: { label: "Pick regions" },
  add_role: { label: "Add a role" },
  check_history: { label: "Check work history" },
  add_skills: { label: "Add skills" },
  add_history: { label: "Add work history" },
  add_projects: { label: "Add a project" },
};

export function profileLinkFor(action: NudgeAction): { label: string; href: string } | null {
  const part = PROFILE_PART[action];
  return part ? { label: part.label, href: "/profile" } : null;
}

/** Adds Remote to how the person wants to work, then looks again. */
export async function addRemoteAndLookAgain(token: string): Promise<void> {
  const profile = await fetchProfile(token);
  if (!profile) throw new Error("Add your profile first.");
  const form = toFormState(profile);
  if (!form.workPreference.includes("remote")) {
    form.workPreference = [...form.workPreference, "remote"];
    const body = toProfileUpsert(profile, form);
    // The API rejects an empty phone; a person with none on file has nothing to send.
    if (!body.phone) delete body.phone;
    await saveProfile(body, token);
  }
  await startMatchRun(token);
  invalidate("match");
}
