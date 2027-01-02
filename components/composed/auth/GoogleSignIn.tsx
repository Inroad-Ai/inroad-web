"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { GoogleMark } from "@/components/ui/GoogleMark";
import { googleSignInUrl } from "@/lib/api-client/client";

/** Continue with Google, then the "or" divider that leads into the form. */
export function GoogleSignIn() {
  // Google takes a moment to open. A second click would start a second sign-in.
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    // Back from Google can show this page exactly as it was left.
    const shown = () => setLeaving(false);
    window.addEventListener("pageshow", shown);
    return () => window.removeEventListener("pageshow", shown);
  }, []);

  return (
    <div className="grid gap-5">
      <Button
        type="button"
        variant="quiet"
        size="lg"
        icon={<GoogleMark />}
        loading={leaving}
        onClick={() => {
          setLeaving(true);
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
