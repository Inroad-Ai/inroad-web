import Link from "next/link";

import { StartOver } from "@/components/composed/ledger/shell/StartOver";
import { allScreens } from "@/lib/ledger/screen-list";

export default function ScreensPage() {
  return (
    <main className="scl">
      <h1>All screens</h1>
      <StartOver />
      {allScreens().map((group) => (
        <section key={group.name}>
          <h2>{group.name}</h2>
          <ul>
            {group.screens.map((screen) => (
              <li key={screen.href}>
                <Link href={screen.href}>{screen.name}</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
