import { MOCK_MODE } from "@/lib/mock/config";

import { AuthForm } from "./AuthForm";
import { AuthHeading } from "./AuthHeading";
import { EmailEntry } from "./EmailEntry";

const MOCK_TITLES = { login: "Welcome back", signup: "Create your account" } as const;

export function AuthEntry({ mode }: { mode: "signup" | "login" }) {
  if (!MOCK_MODE) return <AuthForm mode={mode} />;
  return (
    <div className="grid gap-8">
      <AuthHeading title={MOCK_TITLES[mode]} />
      <EmailEntry mode={mode} />
    </div>
  );
}
