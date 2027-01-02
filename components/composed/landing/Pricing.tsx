import Link from "next/link";

import { Ic } from "@/components/ui/kit";
import { COSTS, PLANS, PRICING_NOTE } from "@/lib/landing/pricing";

import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

/** What Free, Pro and the credit packs include. Buying happens in Settings, once signed in. */
export function Pricing({ signedIn }: { signedIn: boolean }) {
  return (
    <section id="pricing" className="lp-section bg-paper">
      <div className="lp-wrap">
        <SectionHeading eyebrow="Pricing" title="Start free," quiet="pay when you need more.">
          Everyone gets free uses each month. Credits are for when those run out.
        </SectionHeading>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PLANS.map((plan) => {
            const pro = plan.name === "Pro";
            return (
              <li
                key={plan.name}
                className={`flex flex-col rounded-card bg-mist p-6 ${pro ? "ring-2 ring-accent" : ""}`}
              >
                <h3 className="text-base font-sans-semibold">{plan.name}</h3>
                <p className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-3xl font-sans-semibold tabular-nums">{plan.price}</span>
                  <span className="text-sm text-ink-muted">{plan.per}</span>
                </p>
                <p className="mt-2 text-sm text-ink-muted">{plan.note}</p>
                <ul className="mb-6 mt-5 grid gap-2.5 text-sm">
                  {plan.points.map((point) => (
                    <li key={point} className="flex gap-2">
                      <span className="mt-0.5 shrink-0 text-accent">
                        <Ic n="check" size="s" />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
                <Link
                  href={signedIn ? "/settings#billing" : "/signup"}
                  className={`lp-btn mt-auto w-full ${pro ? "lp-btn-blue" : "bg-paper"}`}
                >
                  {signedIn && plan.name === "Free" ? "See your plan" : plan.action}
                </Link>
              </li>
            );
          })}
        </ul>
        <Reveal className="mx-auto mt-10 max-w-3xl">
          <h3 className="text-base font-sans-semibold">What each thing costs</h3>
          <table className="mt-3 w-full text-left text-sm">
            <thead className="text-ink-muted">
              <tr className="border-b border-line">
                <th className="py-2.5 pr-3 font-sans-medium">What you do</th>
                <th className="py-2.5 pr-3 font-sans-medium">Free each month</th>
                <th className="py-2.5 font-sans-medium">With credits</th>
              </tr>
            </thead>
            <tbody>
              {COSTS.map((cost) => (
                <tr key={cost.action} className="border-b border-line align-top">
                  <th scope="row" className="py-2.5 pr-3 font-sans-medium">
                    {cost.action}
                  </th>
                  <td className="py-2.5 pr-3 tabular-nums">{cost.free}</td>
                  <td className="py-2.5 tabular-nums">{cost.credits}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-sm text-ink-muted">{PRICING_NOTE}</p>
        </Reveal>
      </div>
    </section>
  );
}
