import type { MarketPart } from "@/lib/ledger/own-market";

import { Section } from "../ui/Section";

interface MarketTableProps {
  parts: MarketPart[];
  picked: string;
  onPick: (name: string) => void;
}

/** The numbers behind the map. */
export function MarketTable({ parts, picked, onPick }: MarketTableProps) {
  return (
    <Section title="The parts, in the order of your rules" className="tb1">
      <table className="t2 cmp mkt">
        <thead>
          <tr>
            <th>Part</th>
            <th>New this year</th>
            <th>Since September</th>
            <th>Raised</th>
            <th>Open jobs</th>
          </tr>
        </thead>
        <tbody>
          {parts.map((part) => (
            <tr key={part.name} onClick={() => onPick(part.name)}>
              <td>
                <button type="button" aria-pressed={part.name === picked}>
                  <b>{part.name}</b>
                </button>
              </td>
              <td>{part.companies}</td>
              <td>{part.growth ? `+${part.growth}` : "0"}</td>
              <td>${part.raised}m</td>
              <td>{part.jobs}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}
