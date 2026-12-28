import type {
  CertificateEntry,
  EducationEntry,
  LanguageEntry,
  Profile,
  ProfileUpsert,
  ProjectEntry,
  WorkHistoryEntry,
} from "@/lib/api-client/client";
import { regionsToSave, type RegionOption, type WorkPreferenceOption } from "@/lib/onboarding";
import {
  validateEmail,
  validateLocation,
  validateName,
  validatePhone,
  validateUrl,
} from "@/lib/onboarding-schema";
import { toUpsert } from "@/lib/profile";

export interface FormState {
  firstName: string;
  lastName: string;
  headline: string;
  company: string;
  email: string;
  phone: string;
  location: string;
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
  xUrl: string;
  summary: string;
  skills: string[];
  workHistory: WorkHistoryEntry[];
  education: EducationEntry[];
  projects: ProjectEntry[];
  certificates: CertificateEntry[];
  languages: LanguageEntry[];
  workPreference: WorkPreferenceOption[];
  regions: RegionOption[];
  excludedPlaces: string[];
  targetRoles: string[];
}

export type ValidatedField =
  | "firstName"
  | "lastName"
  | "email"
  | "phone"
  | "location"
  | "linkedinUrl"
  | "githubUrl"
  | "portfolioUrl"
  | "xUrl"
  | "workPreference"
  | "targetRoles";

export type ValidationErrors = Partial<Record<ValidatedField, string>>;

export type UpdateField = <K extends keyof FormState>(key: K, value: FormState[K]) => void;

/** `needsSearch` is true while a job search is open: it cannot run without a role. */
export function validateProfile(form: FormState, needsSearch = true): ValidationErrors {
  const checks: Record<ValidatedField, string | null> = {
    firstName: validateName(form.firstName),
    lastName: validateName(form.lastName),
    email: validateEmail(form.email),
    phone: form.phone.trim() ? validatePhone(form.phone) : null,
    location: validateLocation(form.location),
    linkedinUrl: validateUrl(form.linkedinUrl),
    githubUrl: validateUrl(form.githubUrl),
    portfolioUrl: validateUrl(form.portfolioUrl),
    xUrl: validateUrl(form.xUrl),
    workPreference: form.workPreference.length || !needsSearch ? null : "Pick at least one.",
    targetRoles: form.targetRoles.length || !needsSearch ? null : "Add at least one role.",
  };

  return Object.fromEntries(
    Object.entries(checks).filter((entry): entry is [ValidatedField, string] => Boolean(entry[1])),
  );
}

export function toFormState(profile: Profile): FormState {
  return {
    firstName: profile.first_name,
    lastName: profile.last_name,
    headline: profile.headline ?? "",
    company: profile.company ?? "",
    email: profile.email,
    phone: profile.phone ?? "",
    location: profile.location ?? "",
    linkedinUrl: profile.linkedin_url ?? "",
    githubUrl: profile.github_url ?? "",
    portfolioUrl: profile.portfolio_url ?? "",
    xUrl: profile.x_url ?? "",
    summary: profile.summary ?? "",
    // Optional in the generated type because the server defaults them, so
    // they are absent rather than empty on a profile with no parse.
    skills: profile.skills ?? [],
    workHistory: profile.work_history ?? [],
    education: profile.education ?? [],
    projects: profile.projects ?? [],
    certificates: profile.certificates ?? [],
    languages: profile.languages ?? [],
    workPreference: profile.work_preference ?? [],
    regions: profile.regions ?? [],
    excludedPlaces: profile.excluded_places ?? [],
    targetRoles: profile.target_roles ?? [],
  };
}

/** The form for an account that has no profile yet. */
export function emptyFormState(): FormState {
  return {
    firstName: "",
    lastName: "",
    headline: "",
    company: "",
    email: "",
    phone: "",
    location: "",
    linkedinUrl: "",
    githubUrl: "",
    portfolioUrl: "",
    xUrl: "",
    summary: "",
    skills: [],
    workHistory: [],
    education: [],
    projects: [],
    certificates: [],
    languages: [],
    workPreference: [],
    regions: [],
    excludedPlaces: [],
    targetRoles: [],
  };
}

/** Empty means "not set" on the way out. Sending "" would store a blank
 * string that reads as a real value everywhere downstream. */
function orNull(value: string): string | null {
  return value.trim() || null;
}

function withoutBlanks<T extends object>(entries: T[]): T[] {
  return entries.filter((entry) =>
    Object.values(entry).some((value) => typeof value === "string" && value.trim()),
  );
}

/** `profile` is null when the account has none yet: the form then carries
 * every field, so nothing needs filling in from a saved row. */
export function toProfileUpsert(profile: Profile | null, form: FormState): ProfileUpsert {
  const changes: ProfileUpsert = {
    first_name: form.firstName.trim(),
    last_name: form.lastName.trim(),
    headline: orNull(form.headline),
    company: orNull(form.company),
    email: form.email.trim(),
    phone: orNull(form.phone),
    location: orNull(form.location),
    linkedin_url: orNull(form.linkedinUrl),
    github_url: orNull(form.githubUrl),
    portfolio_url: orNull(form.portfolioUrl),
    x_url: orNull(form.xUrl),
    summary: form.summary.trim(),
    skills: form.skills,
    work_history: withoutBlanks(form.workHistory),
    education: withoutBlanks(form.education),
    projects: withoutBlanks(form.projects),
    certificates: withoutBlanks(form.certificates),
    languages: withoutBlanks(form.languages),
    work_preference: form.workPreference,
    regions: regionsToSave(form.workPreference, form.regions),
    excluded_places: form.excludedPlaces,
    target_roles: form.targetRoles,
  };
  return profile ? toUpsert(profile, changes) : changes;
}

export function completionPercent(form: FormState, needsSearch = true): number {
  const checks = [
    form.firstName.trim(),
    form.lastName.trim(),
    form.email.trim(),
    form.headline.trim(),
    form.location.trim(),
    ...(needsSearch
      ? [form.targetRoles.length, form.workPreference.length]
      : [form.projects.length]),
    form.summary.trim(),
    form.skills.length,
    form.workHistory.length,
    form.education.length,
    form.linkedinUrl || form.githubUrl || form.portfolioUrl || form.xUrl,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

/** Skills and a summary can come from setup or be typed in, and projects from
 * GitHub, so on their own they are not an imported resume. */
export function hasResumeData(form: FormState): boolean {
  return Boolean(form.workHistory.length || form.education.length || form.certificates.length);
}

const REQUIRED_FIELDS: { key: "firstName" | "lastName" | "email"; label: string }[] = [
  { key: "firstName", label: "first name" },
  { key: "lastName", label: "last name" },
  { key: "email", label: "email" },
];

/** The fields a new profile cannot be saved without, still blank. */
export function missingRequiredFields(form: FormState, needsSearch = true): string[] {
  const missing = REQUIRED_FIELDS.filter(({ key }) => !form[key].trim()).map(({ label }) => label);
  // These two live on the Search preferences tab, so name the tab: the person
  // cannot see them from the details tab they start on.
  if (needsSearch && !form.targetRoles.length) {
    missing.push("a target role (Search preferences)");
  }
  if (needsSearch && !form.workPreference.length) {
    missing.push("a work preference (Search preferences)");
  }
  return missing;
}

export interface SaveStatus {
  message: string;
  /** What is still blank, as a short sentence; null when nothing is. */
  note: string | null;
  canSave: boolean;
  tone: "done" | "pending";
}

export function saveStatus({
  hasProfile,
  isDirty,
  saved,
  missing,
}: {
  hasProfile: boolean;
  isDirty: boolean;
  saved: boolean;
  missing: string[];
}): SaveStatus {
  if (!hasProfile) {
    return {
      message: "Add your details to create your profile",
      note: missing.length ? `Still needed: ${missing.join(", ")}.` : null,
      canSave: missing.length === 0,
      tone: "pending",
    };
  }
  if (saved || !isDirty) {
    return { message: "Your profile is up to date.", note: null, canSave: false, tone: "done" };
  }
  return {
    message: "Save changes to update your matching profile.",
    note: null,
    canSave: true,
    tone: "pending",
  };
}
