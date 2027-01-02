import type { Metadata } from "next";

import { AuthSplit } from "@/components/composed/auth/AuthSplit";
import { ResetPasswordForm } from "@/components/composed/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Set a new password - Introlee",
  robots: { index: false, follow: true },
};

// Reads the reset token from the query string at request time.
export const dynamic = "force-dynamic";

export default function ResetPasswordPage() {
  return (
    <AuthSplit>
      <ResetPasswordForm />
    </AuthSplit>
  );
}
