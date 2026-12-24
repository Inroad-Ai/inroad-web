const EMAIL = /^\S+@\S+\.\S{2,}$/;
const EXAMPLE_ENDING = "Add the ending, for example sara@fernlight.com";

/** What is wrong with an email, in words for the person. Empty when it is fine. */
export function emailProblem(value: string): string {
  const email = value.trim();
  if (!email) return "Type your email first";
  if (/\s/.test(email)) return "Take the space out of the email";
  if (!email.includes("@")) return "Add the @ and what comes after it";
  if ((email.match(/@/g) ?? []).length > 1) return "Keep only one @ in the email";
  if (email.startsWith("@")) return "Add the part before the @";
  return EMAIL.test(email) ? "" : EXAMPLE_ENDING;
}

export const FILE_LIMIT_MB = 10;
export const FILE_TYPES = ".pdf,.doc,.docx";
export type FileProblem = "" | "badfile" | "big";

export function fileProblem(file: { name: string; size: number }): FileProblem {
  if (!/\.(pdf|docx?)$/i.test(file.name) || file.size === 0) return "badfile";
  return file.size > FILE_LIMIT_MB * 1024 * 1024 ? "big" : "";
}

export function fileSize(bytes: number): string {
  const megabytes = bytes / 1024 / 1024;
  return megabytes >= 1
    ? `${Math.round(megabytes)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

const FREE_MAIL = /^(gmail|googlemail|outlook|hotmail|live|yahoo|icloud|proton|protonmail|mail)\./;

/** The website behind a work email. Empty for a personal mailbox. */
export function siteOfEmail(email: string): string {
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  return FREE_MAIL.test(domain) ? "" : domain;
}
