"use client";

import { useRouter } from "next/navigation";

import { isNewAccount } from "@/lib/ledger/account";
import { withName } from "@/lib/ledger/greeting";
import { pageHref } from "@/lib/ledger/routes";
import { useStore } from "@/lib/ledger/use-store";
import { approvalsFor } from "@/lib/ledger/work-approvals";
import { homeStores } from "@/lib/ledger/work-home";
import { greetingFor, nextStep } from "@/lib/ledger/work-next";
import { riverSteps } from "@/lib/ledger/work-river";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { BoneRows } from "../ui/Bone";
import { Info } from "../ui/Info";
import { Section } from "../ui/Section";

import { Approvals } from "./Approvals";
import { Hero } from "./Hero";
import { HomeAside } from "./HomeAside";
import { NewSince } from "./NewSince";
import { River } from "./River";

const NEW_TITLE = {
  find: "New since Friday",
  meet: "New since Friday",
  job: "Closing soon",
  map: "You watch these",
};
const KNOWN_WHILE_LOADING = 2;

export function HomeBody({ loading = false }: { loading?: boolean }) {
  const { pipeline, info } = usePipeline();
  const router = useRouter();
  const work = useWork();
  const step = nextStep(pipeline, work, useStore(homeStores.of(pipeline)));
  const shown = step ? (step.target.kind === "message" ? step.target.id : step.target.page) : "";
  const approvals = approvalsFor(pipeline, work, info.draftWord, shown);
  return (
    <>
      <div className="hh">
        <div>
          <p className="big">{withName("Good morning", info.firstName)}</p>
          {loading ? (
            <p className="ld wk" role="status">
              <span className="sn" />
              Reading what changed since Friday. Your messages come first
            </p>
          ) : (
            <p className="ld">{greetingFor(pipeline, work)}.</p>
          )}
        </div>
      </div>
      <River steps={riverSteps(pipeline, work)} known={loading ? KNOWN_WHILE_LOADING : undefined} />
      <div className="hg2">
        <div>
          <Hero loading={loading} />
          <div className="two">
            <Section
              title={
                <>
                  Needs your yes{" "}
                  {loading || !approvals.length ? null : <em className="ct">{approvals.length}</em>}
                </>
              }
              side={<Info text="Nothing leaves InRoad before you say yes" />}
            >
              {loading ? (
                <BoneRows rows={3} widths={[58, 22]} />
              ) : (
                <Approvals list={approvals} more={Boolean(shown)} />
              )}
            </Section>
            <Section
              title={isNewAccount(work) && pipeline !== "job" ? "New today" : NEW_TITLE[pipeline]}
              side={
                <button
                  type="button"
                  className="lk"
                  onClick={() => router.push(pageHref(pipeline, "list"))}
                >
                  See all
                </button>
              }
            >
              {loading ? <BoneRows rows={3} widths={[58, 22]} /> : <NewSince />}
            </Section>
          </div>
        </div>
        <HomeAside loading={loading} />
      </div>
    </>
  );
}
