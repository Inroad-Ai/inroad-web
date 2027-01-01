import type { Metadata } from "next";

import { AuthCentered } from "@/components/composed/auth/AuthSplit";
import { AuthHeading } from "@/components/composed/auth/AuthHeading";
import { Button } from "@/components/ui/Button";
import { PAGE_MISSING } from "@/lib/page-errors";

export const metadata: Metadata = { title: "Page not found - IntroLee" };

export default function NotFound() {
  return (
    <AuthCentered>
      <AuthHeading title={PAGE_MISSING.title}>{PAGE_MISSING.body}</AuthHeading>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button href="/" size="lg">
          Go to Home
        </Button>
        <Button href="/login" variant="quiet" size="lg">
          Sign in
        </Button>
      </div>
    </AuthCentered>
  );
}
