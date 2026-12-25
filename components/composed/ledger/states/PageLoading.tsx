import type { ReactNode } from "react";

import type { PageKey } from "@/lib/ledger/types";

import { Bone, BoneRows } from "../ui/Bone";

import { PAGE_COPY } from "./page-copy";

export type LoadingShape = PageKey | "rows" | "cards";

interface PageLoadingProps {
  /** A page name draws that page. Use "rows" or "cards" for anything else. */
  shape: LoadingShape;
  /** What is being read right now. Known pages have their own line. */
  text?: string;
  /** Only the grey shapes, without a line about what is being read. */
  quiet?: boolean;
}

const isPage = (shape: LoadingShape): shape is PageKey => shape in PAGE_COPY;
const times = (count: number) => Array.from({ length: count }, (_, index) => index);

const CARDS = (
  <div className="gb g2">
    {times(4).map((card) => (
      <div key={card}>
        <Bone width="44%" />
        <u style={{ height: 120 }} />
      </div>
    ))}
  </div>
);

const DRAWN: Partial<Record<LoadingShape, ReactNode>> = {
  cards: CARDS,
  reports: CARDS,
  board: (
    <div className="gb">
      {[4, 3, 2, 1, 1].map((count, column) => (
        <div key={column}>
          <Bone width="50%" />
          {times(count).map((card) => (
            <u key={card} />
          ))}
        </div>
      ))}
    </div>
  ),
  mmap: (
    <div className="gb gm">
      {times(4).map((part) => (
        <u key={part} />
      ))}
    </div>
  ),
  site: (
    <div className="gb gs">
      <u />
      <div>
        {times(4).map((line) => (
          <div key={line} className="gsl">
            <Bone width="80%" />
            <Bone width="56%" />
          </div>
        ))}
      </div>
    </div>
  ),
};

export function PageLoading({ shape, text, quiet = false }: PageLoadingProps) {
  const line = text ?? (isPage(shape) ? PAGE_COPY[shape].loading : "Opening this page");
  return (
    <>
      {quiet ? null : (
        <div className="ldl" role="status">
          <span className="sn" />
          <b>{line}</b>
          <span className="mu">You can already use the menu</span>
        </div>
      )}
      {DRAWN[shape] ?? (
        <section className="bxs" aria-hidden="true">
          <BoneRows rows={7} />
        </section>
      )}
    </>
  );
}
