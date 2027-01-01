import type { Metadata } from "next";

import { LoginAside } from "@/components/composed/auth/AuthAsides";
import { AuthSplit } from "@/components/composed/auth/AuthSplit";
import { ResetPasswordForm } from "@/components/composed/auth/ResetPasswordForm";

export const metadata: Metadata = { title: "Set a new password - IntroLee" };

// Reads the reset token from the query string at request time.
export const dynamic = "force-dynamic";

export default function ResetPasswordPage() {
  return (
    <AuthSplit aside={<LoginAside />}>
      <ResetPasswordForm />
    </AuthSplit>
  );
}
