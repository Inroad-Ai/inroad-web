"use client";

import { useState } from "react";

import { showToast } from "@/lib/ledger/ui-store";
import { addPortfolio, approve } from "@/lib/ledger/work-approvals";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";

const LOOKS_LIKE_LINK = /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i;

export function PortfolioForm({ id, onDone }: { id: string; onDone: () => void }) {
  const { pipeline } = usePipeline();
  const [link, setLink] = useState("");
  const [wrong, setWrong] = useState(false);
  const save = () => {
    const clean = link.trim();
    if (!LOOKS_LIKE_LINK.test(clean)) return setWrong(true);
    onDone();
    showToast("Your link goes with every note that asks for it", addPortfolio(pipeline, id, clean));
  };
  const skip = () => {
    onDone();
    showToast(
      "We do not ask again",
      approve(
        pipeline,
        id,
        "You decided not to add a portfolio link",
        "We leave it out of your notes",
      ),
    );
  };
  return (
    <form
      className="dcd"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <label htmlFor="portfolio-link">Link to your work</label>
      <input
        id="portfolio-link"
        type="text"
        inputMode="url"
        value={link}
        placeholder="hamza.example/work"
        aria-invalid={wrong}
        aria-describedby="portfolio-help"
        onChange={(event) => {
          setLink(event.target.value);
          setWrong(false);
        }}
      />
      <small id="portfolio-help" className={wrong ? "er" : ""}>
        {wrong
          ? "This does not look like a link. Try name.example/work"
          : "One page with one project is enough."}
      </small>
      <div className="pmf">
        <Button small look="primary" type="submit">
          Save the link
        </Button>
        <Button small look="quiet" onClick={skip}>
          I have none
        </Button>
      </div>
    </form>
  );
}
