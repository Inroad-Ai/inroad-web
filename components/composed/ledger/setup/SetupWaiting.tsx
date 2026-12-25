import type { SetupStep } from "@/lib/ledger/routes";

import { Bone, BoneRows } from "../ui/Bone";

import type { SetupPageProps } from "./page-props";
import { SetupBar } from "./SetupBar";

const LINES = [92, 78, 86, 64];

function Head() {
  return (
    <div className="lh">
      <div className="swh">
        <Bone width="min(420px, 80%)" height={26} />
        <Bone width="min(260px, 56%)" height={14} />
      </div>
    </div>
  );
}

function Box({ lines }: { lines: number }) {
  return (
    <section className="bxs swb">
      {LINES.slice(0, lines).map((width) => (
        <Bone key={width} width={`${width}%`} />
      ))}
    </section>
  );
}

/** The grey shape of a setup page, until what the person saved is read. No number, no name. */
export function SetupWaiting({
  step,
  pipeline,
  state,
}: SetupPageProps & { step: Exclude<SetupStep, "say"> }) {
  const live = step === "live";
  return (
    <>
      <SetupBar step={step} pipeline={pipeline ?? "find"} state={state} />
      <main className={live ? "lv" : "fs"} aria-busy="true">
        <p className="sr" role="status">
          Opening this page
        </p>
        <div aria-hidden="true">
          <Head />
          {live ? (
            <div className="lg2">
              <aside>
                <Box lines={3} />
                <Box lines={4} />
              </aside>
              <div className="rr">
                <section className="bxs">
                  <BoneRows rows={7} />
                </section>
              </div>
            </div>
          ) : (
            <div className="fg">
              <aside className="pfs">
                <Box lines={3} />
                <Box lines={3} />
              </aside>
              <div className="mc">
                <Box lines={4} />
                <Box lines={4} />
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
