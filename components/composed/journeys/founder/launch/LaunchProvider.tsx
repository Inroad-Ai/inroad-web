"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { Drawer } from "@/components/ui/Drawer";
import { useFirstSearch, type ProductRef } from "@/lib/data/founder";
import { useGoals } from "@/lib/workspace/goals";

const LaunchPanel = dynamic(() => import("./LaunchPanel").then((panel) => panel.LaunchPanel));

const LaunchContext = createContext<() => void>(() => undefined);

/** Opens the side panel that finds customers for another product. */
export const useLaunch = () => useContext(LaunchContext);

/** Starts the search once the site is read, also after the panel is closed. */
function KeepGoing({ target }: { target: ProductRef }) {
  useFirstSearch(target);
  return null;
}

/** The side panel a founder adds a product in, over whichever page they are on. It stays open
 * while the results come in, so nothing has to be looked for on other pages. */
export function LaunchProvider({ children }: { children: ReactNode }) {
  const { active } = useGoals();
  const goalId = active?.journey === "founder" ? active.id : null;
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState<ProductRef | null>(null);
  const close = useCallback(() => setOpen(false), []);
  const launch = useCallback(() => {
    setTarget(null);
    setOpen(true);
  }, []);

  // A button in the panel leads to a page, which the panel must not cover.
  useEffect(() => setOpen(false), [path]);

  const value = useMemo(() => launch, [launch]);
  return (
    <LaunchContext.Provider value={value}>
      {children}
      {target ? <KeepGoing key={target.productId} target={target} /> : null}
      {goalId ? (
        <Drawer
          open={open}
          onClose={close}
          side="right"
          size="work"
          label="Find customers for a product"
        >
          <LaunchPanel goalId={goalId} target={target} onStarted={setTarget} onClose={close} />
        </Drawer>
      ) : null}
    </LaunchContext.Provider>
  );
}
