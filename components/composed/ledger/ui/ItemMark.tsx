"use client";

import { usePipeline } from "../shell/PipelineContext";

import { CompanyMark } from "./CompanyMark";
import { Face } from "./Face";

/** A face in Meet people, a company logo everywhere else. Finds the logo by name. */
export function ItemMark({ name, size = 22 }: { name: string; size?: number }) {
  const { pipeline, data } = usePipeline();
  if (pipeline === "meet") return <Face name={name} size={size} />;
  const found = data.items.find((item) => item.name === name);
  const index =
    found?.index ?? [...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 8;
  return <CompanyMark index={index} size={size} />;
}
