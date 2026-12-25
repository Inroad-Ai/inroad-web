import type { Metadata } from "next";

import { LoginAside } from "@/components/composed/auth/AuthAsides";
import { AuthSplit } from "@/components/composed/auth/AuthSplit";
import { ForgotPasswordForm } from "@/components/composed/auth/ForgotPasswordForm";

export const metadata: Metadata = { title: "Reset your password - InRoad" };

export default function ForgotPasswordPage() {
  return (
    <AuthSplit aside={<LoginAside />}>
      <ForgotPasswordForm />
    </AuthSplit>
  );
}
