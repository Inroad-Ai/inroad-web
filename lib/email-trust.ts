import { formatRelativeDays } from "@/lib/format";
import type { EmailStatus, Person } from "@/lib/types";

export type EmailTrustTone = "success" | "warning" | "rose" | "neutral";

/** How much weight an address can carry, whatever the surface that shows it. */
export type EmailTrustLevel = "positive" | "caution" | "risk" | "danger";

export interface EmailTrust {
  label: string;
  tone: EmailTrustTone;
  /** What the status means, for a reader who has not seen it before. */
  meaning: string;
  /** Provider, confidence and when it was checked, when any of them is known. */
  detail: string | null;
}

export interface EmailStatusView {
  label: string;
  level: EmailTrustLevel;
  /** Plain-English line to show next to the address. */
  hint: string;
  /** False when a send needs a deliberate extra step first. */
  canSendOneClick: boolean;
}

const POSITIVE_HINT = "An email provider says this address accepts mail.";

const STATUS: Record<EmailStatus, EmailStatusView> = {
  published: {
    label: "Published",
    level: "positive",
    hint: "The address is listed on the company's own pages.",
    canSendOneClick: true,
  },
  verified: {
    label: "Verified",
    level: "positive",
    hint: POSITIVE_HINT,
    canSendOneClick: true,
  },
  accept_all: {
    label: "Accept-all",
    level: "caution",
    hint: "The mail server accepts any address, so we cannot confirm this inbox exists.",
    canSendOneClick: false,
  },
  unverified: {
    label: "Unverified",
    level: "risk",
    hint: "A provider returned this address but could not confirm it. It may bounce.",
    canSendOneClick: false,
  },
  guessed: {
    label: "Guessed",
    level: "risk",
    hint: "Built from the company's address pattern. Nobody has confirmed it, so it may bounce.",
    canSendOneClick: false,
  },
  bounced: {
    label: "Bounced",
    level: "danger",
    hint: "Mail to this address came back. Do not use it.",
    canSendOneClick: false,
  },
  unknown: {
    label: "Not checked",
    level: "risk",
    hint: "We have not checked whether this address works. It may bounce.",
    canSendOneClick: false,
  },
};

/** The label, level and hint for an API email status. A missing or future
 * status reads as not checked, never as trusted. */
export function describeEmailStatus(status: string | null | undefined): EmailStatusView {
  return Object.hasOwn(STATUS, status ?? "") ? STATUS[status as EmailStatus] : STATUS.unknown;
}

const LEVEL_TONE: Record<EmailTrustLevel, EmailTrustTone> = {
  positive: "success",
  caution: "warning",
  risk: "neutral",
  danger: "rose",
};

/** The badge tone for a level. */
export const emailLevelTone = (level: EmailTrustLevel): EmailTrustTone => LEVEL_TONE[level];

const PROVIDER_LABEL: Record<string, string> = {
  hunter: "Hunter",
  apollo: "Apollo",
  prospeo: "Prospeo",
};

type TrustFields = Pick<
  Person,
  "email" | "email_status" | "email_confidence" | "email_provider" | "email_checked_at"
>;

/** The provider's display name, or "Source not recorded" when none is known. */
export function providerLabel(provider: string | null | undefined): string {
  const key = provider?.trim();
  if (!key) return "Source not recorded";
  return PROVIDER_LABEL[key.toLowerCase()] ?? key;
}

/** When an address was last checked, or "Not checked" when it never was. */
export function checkedLabel(checkedAt: string | null | undefined): string {
  if (!checkedAt || Number.isNaN(Date.parse(checkedAt))) return "Not checked";
  return `Checked ${formatRelativeDays(checkedAt)}`;
}

/** How far to trust a person's email, or null when they have none. Rows saved
 * before the status existed read as not checked, never as verified. */
export function emailTrust(person: TrustFields): EmailTrust | null {
  if (!person.email) return null;
  const view = describeEmailStatus(person.email_status);
  const base = { label: view.label, tone: LEVEL_TONE[view.level], meaning: view.hint };

  const parts: string[] = [];
  if (person.email_provider) {
    parts.push(PROVIDER_LABEL[person.email_provider] ?? person.email_provider);
  }
  if (typeof person.email_confidence === "number") {
    parts.push(`${Math.round(person.email_confidence)}% confidence`);
  }
  if (person.email_checked_at) {
    parts.push(`checked ${formatRelativeDays(person.email_checked_at)}`);
  }
  return { ...base, detail: parts.length > 0 ? parts.join(" · ") : null };
}
