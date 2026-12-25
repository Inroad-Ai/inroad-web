import type { ReactNode } from "react";

interface SettingRowProps {
  title: string;
  about: ReactNode;
  children?: ReactNode;
}

export function SettingRow({ title, about, children }: SettingRowProps) {
  return (
    <div className="str">
      <div>
        <b>{title}</b>
        <small>{about}</small>
      </div>
      {children}
    </div>
  );
}
