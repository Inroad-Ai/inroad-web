import type { Metadata } from "next";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";

import "@/styles/ledger/tokens.css";
import "@/styles/ledger/base.css";
import "@/styles/ledger/screens.css";
import "@/styles/ledger/setup.css";
import "@/styles/ledger/work.css";
import "@/styles/ledger/own.css";
import "@/styles/ledger/daily.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: "InRoad preview",
  description: "The new InRoad, on example data.",
  robots: { index: false },
};

export default function PreviewLayout({ children }: { children: ReactNode }) {
  return <div className={`ledger ${inter.variable}`}>{children}</div>;
}
