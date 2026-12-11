import type { Metadata } from "next";

import { SignupAside } from "@/components/composed/auth/AuthAsides";
import { AuthHeading } from "@/components/composed/auth/AuthHeading";
import { AuthSplit } from "@/components/composed/auth/AuthSplit";
import { EmailEntry } from "@/components/composed/auth/EmailEntry";

export const metadata: Metadata = { title: "Create your account - Inroad" };

export default function SignupPage() {
  return (
    <AuthSplit aside={<SignupAside />}>
      <div className="grid gap-8">
        <AuthHeading title="Create your account" />
        <EmailEntry mode="signup" />
      </div>
    </AuthSplit>
  );
}
