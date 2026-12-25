import { SITE_FIXES } from "@/lib/ledger/own-site";

import { useFirstDay } from "../shell/use-first-day";
import { CompanyMark } from "../ui/CompanyMark";
import { Icon } from "../ui/Icon";

interface SitePreviewProps {
  address: string;
  open: string | null;
  done: string[];
  onPick: (id: string) => void;
}

/** A small picture of the website. The open fix shows the old words and the new ones. */
export function SitePreview({ address, open, done, onPick }: SitePreviewProps) {
  const { fresh } = useFirstDay();
  const shows = (id: string) => open === id || done.includes(id);
  const mark = (id: string) => (open === id ? "mkd" : "");
  const pin = (id: string) => {
    const fix = SITE_FIXES.find((entry) => entry.id === id);
    if (!fix) return null;
    return (
      <button
        type="button"
        className={`pin ${done.includes(id) ? "ok" : ""}`}
        aria-label={`${fix.pin}. ${fix.title}`}
        data-tip={done.includes(id) ? `${fix.title}. On your website` : fix.title}
        onClick={() => onPick(id)}
      >
        {done.includes(id) ? <Icon name="check" size={13} /> : fix.pin}
      </button>
    );
  };
  return (
    <div className="brw">
      <div className="brb">
        <i />
        <i />
        <i />
        <span>
          <Icon name="shield" size={13} />
          {address}
        </span>
      </div>
      <div className="brp">
        <div className="brn">
          <b className="f1">
            <CompanyMark index={5} size={22} />
            Fernlight
          </b>
          <span className="gx" />
          <span>Product</span>
          <span>Pricing</span>
          <span className="fkb">Try it</span>
        </div>
        <div className={`brh ${mark("who")}`}>
          {pin("who")}
          <h3>
            {open === "who" && !done.includes("who") ? (
              <>
                <del>See what your AI agent did</del>
                <ins>For support teams whose AI agent answers customers</ins>
              </>
            ) : done.includes("who") ? (
              "For support teams whose AI agent answers customers"
            ) : (
              "See what your AI agent did"
            )}
          </h3>
          <p>
            {done.includes("who")
              ? "See every step it took."
              : "Replay every answer, step by step."}
          </p>
          <span className="fkb">Try it</span>
        </div>
        <div className={`brc ${mark("customer")}`}>
          {pin("customer")}
          {shows("customer") ? (
            <>
              <ins>
                {fresh
                  ? "“What one customer said, in their own words”"
                  : "“You had read our refund page. Nobody else did.”"}
              </ins>
              <small>{fresh ? "Their name" : "Nora Fields, Saltbox Retail"}</small>
            </>
          ) : (
            <span className="hol">No customer named here</span>
          )}
        </div>
        <div className="br2">
          <div className={mark("price")}>
            {pin("price")}
            <b>From $49 a month</b>
            <small>
              {shows("price") ? <ins>For each AI agent, not each person</ins> : "For each agent"}
            </small>
          </div>
          <div className={mark("assistants")}>
            {pin("assistants")}
            <b>Works with Zendesk</b>
            <small>And Intercom</small>
            {open === "assistants" && !done.includes("assistants") ? (
              <small>
                <ins>One file that AI assistants can read</ins>
              </small>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
