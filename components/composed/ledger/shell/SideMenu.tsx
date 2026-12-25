"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { isNewAccount } from "@/lib/ledger/account";
import { liveRuns } from "@/lib/ledger/live-run";
import { PIPELINE_MENU, SHARED_MENU } from "@/lib/ledger/menu";
import { changesStore, unreadChanges } from "@/lib/ledger/own-changes";
import { siteStore } from "@/lib/ledger/own-site";
import { pageHref } from "@/lib/ledger/routes";
import { sessionStore, toggleMenuSize } from "@/lib/ledger/session";
import { openOverlay } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import { freshNotifications, openTasks, waitingMessages } from "@/lib/ledger/work";

import { useWorking } from "../home/use-working";
import { Bone } from "../ui/Bone";
import { Face } from "../ui/Face";
import { Icon } from "../ui/Icon";
import { IconButton } from "../ui/IconButton";
import { Mark } from "../ui/Mark";

import { BoardBars } from "./BoardBars";
import { MenuLink } from "./MenuLink";
import { usePipeline } from "./PipelineContext";
import { PipelineSwitch } from "./PipelineSwitch";
import { useFirstDay } from "./use-first-day";
import { useSaved } from "./use-saved";
import { useWork } from "./use-work";

export function SideMenu() {
  const { pipeline, info } = usePipeline();
  const work = useWork();
  const saved = useSaved();
  const session = useStore(sessionStore);
  const run = useStore(liveRuns.of(pipeline)).status;
  const page = usePathname().split("/").at(-1) ?? "home";
  const state = useSearchParams().get("state") ?? "";
  const small = session.menuSmall;
  const isNew = isNewAccount(work);
  const { own } = useFirstDay();
  const site = useStore(siteStore).address;
  const team = pipeline !== "find" ? info.person : own ? site || info.person : info.thing;
  const { working } = useWorking();
  // The pictures of a first day show the example account without its numbers.
  const firstDay =
    !isNew &&
    (state === "empty" ||
      (page === "home" &&
        (["first", "run"].includes(state) || session.firstDay.includes(pipeline))));
  const quiet = isNew
    ? !working.length
    : !working.length || state === "empty" || run === "stopped" || run === "done";

  const counts = {
    items: { value: work.items.length, tone: "" },
    messages: { value: waitingMessages(work).length + (work.board[0]?.more ?? 0), tone: "hot" },
    changes: { value: unreadChanges(useStore(changesStore)), tone: "hot" },
  };
  const isOn = (target: string) =>
    page === target ||
    (target === "board" && page === "prep") ||
    (target === "write" && page === "reply" && pipeline !== "map");

  const shared = (entry: (typeof SHARED_MENU)[keyof typeof SHARED_MENU][number]) => ({
    name: entry.name,
    icon: entry.icon,
    href: pageHref(pipeline, entry.page),
    on: isOn(entry.page),
    small,
  });
  const [home, ask, tasks, notes] = SHARED_MENU.top;
  const [live, history, reports] = SHARED_MENU.work;

  return (
    <nav className={`nv ${small ? "nar" : ""}`} aria-label="Main">
      <div className="ws2">
        <Mark size={28} />
        <b>{saved ? team : <Bone width={110} />}</b>
        <IconButton
          icon="panel"
          size={16}
          label="Menu size"
          tip={small ? "Open the menu" : "Make the menu small"}
          onClick={toggleMenuSize}
        />
      </div>
      <div className="qa">
        <button
          type="button"
          onClick={() => openOverlay("actions")}
          data-tip={small ? "Quick actions, Ctrl K" : undefined}
          aria-label="Quick actions"
        >
          <Icon name="bolt" size={15} />
          <span>Quick actions</span>
          <kbd>Ctrl K</kbd>
        </button>
        <button
          type="button"
          onClick={() => openOverlay("search")}
          data-tip="Search everything. Press /"
          aria-label="Search"
        >
          <Icon name="search" size={15} />
        </button>
      </div>
      <PipelineSwitch firstDay={firstDay} />
      <MenuLink {...shared(home)} />
      <MenuLink {...shared(ask)}>
        <button
          type="button"
          className="nmic"
          onClick={() => openOverlay("voice")}
          data-tip="Talk to InRoad. Hold Space"
          aria-label="Talk to InRoad"
        >
          <Icon name="mic" size={15} />
        </button>
      </MenuLink>
      <MenuLink
        {...shared(tasks)}
        waiting={!saved}
        count={firstDay ? 0 : openTasks(work).filter((t) => t.now).length}
      />
      <MenuLink
        {...shared(notes)}
        waiting={!saved}
        count={firstDay ? 0 : freshNotifications(work).length}
        tone="red"
      />
      <h3>{info.name}</h3>
      {PIPELINE_MENU[pipeline].map((entry) => {
        const count = entry.count && entry.count !== "board" ? counts[entry.count] : null;
        return (
          <MenuLink
            key={entry.page}
            name={entry.name}
            icon={entry.icon}
            href={pageHref(pipeline, entry.page)}
            on={isOn(entry.page)}
            small={small}
            waiting={!saved && Boolean(entry.count)}
            count={firstDay ? 0 : count?.value}
            tone={count?.tone}
            mark={
              saved && entry.count === "board" && !firstDay ? (
                <BoardBars board={work.board} />
              ) : null
            }
          />
        );
      })}
      <h3>What we do for you</h3>
      <MenuLink {...shared(live)} waiting={!saved}>
        {!saved ? null : run === "paused" ? (
          <span className="pul held">Paused</span>
        ) : quiet ? null : (
          <span className="pul" data-tip={working[0]?.title}>
            <i />
            {working.length}
          </span>
        )}
      </MenuLink>
      <MenuLink {...shared(history)} />
      <MenuLink {...shared(reports)} />
      <h3>You decide</h3>
      {SHARED_MENU.decide.map((entry) => (
        <MenuLink key={entry.page} {...shared(entry)} />
      ))}
      <div className="nvf">
        <Link href={pageHref(pipeline, "set")} className={page === "set" ? "on" : ""}>
          {saved ? <Face name={info.person} size={26} /> : <Bone className="c" />}
          <span>
            <b>{saved ? info.person : <Bone width={90} />}</b>
          </span>
          <Icon name="gear" size={16} />
        </Link>
      </div>
    </nav>
  );
}
