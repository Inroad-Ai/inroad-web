import { AuthForm } from "./AuthForm";

export function AuthEntry({ mode }: { mode: "signup" | "login" }) {
  return <AuthForm mode={mode} />;
}
