import Link from "next/link";

import { CompanyLogo } from "@/components/ui/CompanyLogo";
import type { ExploreCompanyLink } from "@/lib/data/explore";

import { SaveButton } from "./Trail";

const NAME = "break-words font-sans-semibold text-ink";
const LINK = `${NAME} hover:underline hover:underline-offset-4`;

/** One company on a problem page: its name and line, and Save. */
export function ProblemCompany({
  company,
  back,
}: {
  company: ExploreCompanyLink;
  /** The page the company was found on, kept with the save. */
  back: string;
}) {
  return (
    <li className="flex items-start gap-3 border-t border-line py-3 text-sm first:border-t-0">
      <CompanyLogo logoUrl={null} seed={company.name} size="xs" />
      <div className="min-w-0 flex-1">
        {!company.href ? (
          <p className={NAME}>{company.name}</p>
        ) : company.external ? (
          <a href={company.href} target="_blank" rel="noreferrer noopener" className={LINK}>
            {company.name}
          </a>
        ) : (
          <Link href={company.href} className={LINK}>
            {company.name}
          </Link>
        )}
        {company.line ? (
          <p className="mt-0.5 line-clamp-2 text-xs text-ink-muted">{company.line}</p>
        ) : null}
      </div>
      <SaveButton
        size="xs"
        item={{
          id: `company:${company.key}`,
          kind: "Company",
          label: company.name,
          href: back,
        }}
      />
    </li>
  );
}
