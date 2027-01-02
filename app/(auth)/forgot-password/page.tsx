import type { Metadata } from "next";

import { AuthSplit } from "@/components/composed/auth/AuthSplit";
import { ForgotPasswordForm } from "@/components/composed/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Reset your password - Introlee",
  robots: { index: false, follow: true },
};

export default function ForgotPasswordPage() {
  return (
    <AuthSplit>
      <ForgotPasswordForm />
    </AuthSplit>
  );
}
