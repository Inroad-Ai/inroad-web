import type { Metadata } from "next";

import { LoginAside } from "@/components/composed/auth/AuthAsides";
import { AuthHeading } from "@/components/composed/auth/AuthHeading";
import { AuthSplit } from "@/components/composed/auth/AuthSplit";
import { EmailEntry } from "@/components/composed/auth/EmailEntry";

export const metadata: Metadata = { title: "Sign in - Inroad" };

export default function LoginPage() {
  return (
    <AuthSplit aside={<LoginAside />}>
      <div className="grid gap-8">
        <AuthHeading title="Welcome back" />
        <EmailEntry mode="login" />
      </div>
    </AuthSplit>
  );
}
