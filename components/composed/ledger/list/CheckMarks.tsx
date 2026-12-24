import { checkAnswers } from "@/lib/ledger/list-facts";
import type { Item } from "@/lib/ledger/types";

import { Icon } from "../ui/Icon";

const LOOK = {
  yes: { mark: "y", icon: "check", words: "yes" },
  no: { mark: "n", icon: "x", words: "no" },
  unknown: { mark: "u", icon: "q", words: "we do not know yet" },
};

/** The five checks of a company, each with its question and answer. */
export function CheckMarks({ item }: { item: Item }) {
  return (
    <span className="ckq">
      {checkAnswers(item).map(({ name, answer }) => {
        const { mark, icon, words } = LOOK[answer];
        const text = `${name}: ${words}`;
        return (
          <i key={name} className={mark} role="img" aria-label={text} data-tip={text}>
            <Icon name={icon} size={12} />
          </i>
        );
      })}
    </span>
  );
}
