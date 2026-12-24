import type { ReactNode } from "react";

import { Icon } from "./Icon";

interface NoticeProps {
  tone: "rd" | "am" | "bl" | "gr" | "no";
  icon: string;
  title: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
}

export function Notice({ tone, icon, title, children, actions }: NoticeProps) {
  return (
    <div className={`nt ${tone}`} role={tone === "rd" ? "alert" : "status"}>
      <Icon name={icon} size={18} />
      <div>
        <b>{title}</b>
        {children ? <p>{children}</p> : null}
        {actions ? <div className="nb">{actions}</div> : null}
      </div>
    </div>
  );
}
