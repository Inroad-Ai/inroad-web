import type { Metadata } from "next";

import { AuthCentered } from "@/components/composed/auth/AuthSplit";
import { AuthHeading } from "@/components/composed/auth/AuthHeading";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Page not found - Inroad" };

export default function NotFound() {
  return (
    <AuthCentered>
      <AuthHeading eyebrow="Error 404" title="We can't find that page">
        The address may be mistyped, or the page may have moved.
      </AuthHeading>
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
