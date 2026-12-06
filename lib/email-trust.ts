import { formatRelativeDays } from "@/lib/format";
import type { EmailStatus, Person } from "@/lib/types";

export type EmailTrustTone = "success" | "warning" | "rose" | "neutral";

export interface EmailTrust {
  label: string;
  tone: EmailTrustTone;
  /** What the status means, for a reader who has not seen it before. */
  meaning: string;
  /** Provider, confidence and when it was checked, when any of them is known. */
  detail: string | null;
}

const STATUS: Record<EmailStatus, Omit<EmailTrust, "detail">> = {
  published: {
    label: "Published",
    tone: "success",
    meaning: "The address is listed on the company's own pages.",
  },
  verified: {
    label: "Verified",
    tone: "success",
    meaning: "An email provider says this address accepts mail.",
  },
  accept_all: {
    label: "Accept-all",
    tone: "warning",
    meaning: "The mail server accepts every address, so this one cannot be confirmed.",
  },
  unverified: {
    label: "Unverified",
    tone: "neutral",
    meaning: "A provider returned this address but could not confirm it.",
  },
  guessed: {
    label: "Guessed",
    tone: "warning",
    meaning: "Built from the company's address pattern. Nobody has confirmed it.",
  },
  bounced: {
    label: "Bounced",
    tone: "rose",
    meaning: "Mail to this address came back. It will not be picked again.",
  },
  unknown: {
    label: "Not checked",
    tone: "neutral",
    meaning: "We have not checked whether this address works.",
  },
};

const PROVIDER_LABEL: Record<string, string> = {
  hunter: "Hunter",
  apollo: "Apollo",
  prospeo: "Prospeo",
};

type TrustFields = Pick<
  Person,
  "email" | "email_status" | "email_confidence" | "email_provider" | "email_checked_at"
>;

/** How far to trust a person's email, or null when they have none. Rows saved
 * before the status existed read as not checked, never as verified. */
export function emailTrust(person: TrustFields): EmailTrust | null {
  if (!person.email) return null;
  const base = STATUS[person.email_status ?? "unknown"] ?? STATUS.unknown;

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
