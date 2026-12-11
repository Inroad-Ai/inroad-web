"use client";

import type { ReactNode } from "react";

import { Notice } from "@/components/ui/Notice";

import { Btn } from "@/components/ui/kit";
import { MissingProfileNotice } from "./MissingProfileNotice";
import { useFindCompanies } from "./useFindCompanies";

/** The two ways in: let the profile find companies, or research one by name.
 * `children` sit after the buttons, on the same row. */
export function FindCompaniesActions({
  size = "sm",
  centered = false,
  children,
}: {
  size?: "sm" | "lg";
  centered?: boolean;
  children?: ReactNode;
}) {
  const { findCompanies, starting, error, missingProfile } = useFindCompanies();

  return (
    <div className={`flex flex-col gap-3 ${centered ? "items-center" : ""}`}>
      <div className={`row wrap ${centered ? "justify-center" : ""}`} style={{ gap: 12 }}>
        <Btn kind={`p ${size}`} icon="arrow" end onClick={findCompanies} disabled={starting}>
          {starting ? "Starting..." : "Find companies for me"}
        </Btn>
        <Btn kind={size} href="/research">
          Research a company
        </Btn>
        {children}
      </div>
      {missingProfile ? <MissingProfileNotice /> : null}
      {error ? <Notice>{error}</Notice> : null}
    </div>
  );
}
