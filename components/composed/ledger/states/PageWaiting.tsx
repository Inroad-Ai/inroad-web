"use client";

import { usePathname } from "next/navigation";

import { PIPELINE_MENU, SHARED_MENU } from "@/lib/ledger/menu";
import type { MenuEntry } from "@/lib/ledger/menu";
import type { PageKey } from "@/lib/ledger/types";

import { usePipeline } from "../shell/PipelineContext";
import { Bone, BoneRows } from "../ui/Bone";
import { Icon } from "../ui/Icon";

import { PageLoading } from "./PageLoading";

const SHARED: readonly MenuEntry[] = Object.values(SHARED_MENU).flat();
const ONE_PART: PageKey[] = ["list", "cmp", "asks", "changes", "history", "links"];
const DRAWN: PageKey[] = ["board", "mmap", "site", "reports"];

/** The grey shape of a page, until what the person saved is read. It never shows a number. */
export function PageWaiting() {
  const { pipeline } = usePipeline();
  const page = usePathname().split("/").at(-1);
  const entry = [...PIPELINE_MENU[pipeline], ...SHARED].find((known) => known.page === page);
  const drawn = DRAWN.find((known) => known === page);
  const one = ONE_PART.some((known) => known === page);
  return (
    <div className="wk0" aria-busy="true">
      <header className="tb0">
        <span className="ttl">
          {entry ? <Icon name={entry.icon} size={17} /> : null}
          <h1>{entry?.name ?? <Bone width={120} />}</h1>
        </span>
      </header>
      <main className="bd" id="ledger-main" tabIndex={-1}>
        <p className="sr" role="status">
          Opening this page
        </p>
        {drawn ? <PageLoading shape={drawn} quiet /> : null}
        {!drawn && one ? <PageLoading shape="rows" quiet /> : null}
        {!drawn && !one ? (
          <div className="hg2" aria-hidden="true">
            <section className="bxs">
              <BoneRows rows={8} />
            </section>
            <section className="bxs">
              <BoneRows rows={4} widths={[52, 24]} />
            </section>
          </div>
        ) : null}
      </main>
    </div>
  );
}
