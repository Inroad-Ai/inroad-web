"use client";

import { Button } from "@/components/ui/Button";
import { GoogleMark } from "@/components/ui/GoogleMark";
import { googleSignInUrl } from "@/lib/api-client/client";

/** Continue with Google, then the "or" divider that leads into the form. */
export function GoogleSignIn() {
  return (
    <div className="grid gap-5">
      <Button
        type="button"
        variant="quiet"
        size="lg"
        icon={<GoogleMark />}
        onClick={() => {
          window.location.href = googleSignInUrl();
        }}
        className="h-12 w-full"
      >
        Continue with Google
      </Button>
      <div className="flex items-center gap-3" aria-hidden>
        <span className="h-px flex-1 bg-line" />
        <span className="utility-label text-ink-faint">or with email</span>
        <span className="h-px flex-1 bg-line" />
      </div>
    </div>
  );
}
