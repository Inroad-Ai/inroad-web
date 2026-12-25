import Link from "next/link";

import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-6 sm:px-8">
        <Link href="/" aria-label="InRoad home" className="rounded-sm">
          <Logo />
        </Link>
        <div className="ml-auto flex items-center gap-5 text-sm font-sans-medium text-ink-muted">
          <Link href="/privacy" className="hover:text-ink">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-ink">
            Terms
          </Link>
          <Button href="/signup" size="sm">
            Start free
          </Button>
        </div>
      </div>
    </footer>
  );
}
