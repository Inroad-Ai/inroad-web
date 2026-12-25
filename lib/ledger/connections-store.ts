import { z } from "zod";

import { APPS, MAIL_APPS } from "./connections-data";
import type { AppInfo } from "./connections-data";
import { momentNow } from "./shown-time";
import { perPipeline } from "./per-pipeline";
import type { PipelineKey } from "./types";
import { changeWork, log } from "./work";

const linkSchema = z.object({
  /** The uses the person said yes to. */
  allowed: z.array(z.string()),
  /** When we started to wait for the other side. Zero means it answered. */
  waitingSince: z.number(),
  checked: z.string(),
});
const connectionsSchema = z.object({
  links: z.record(z.string(), linkSchema),
  wishes: z.array(z.string()),
});
export type Connections = z.infer<typeof connectionsSchema>;

export type LinkState = "off" | "waiting" | "broken" | "on";

const allUses = (name: string) =>
  APPS.find((app) => app.name === name)?.uses.map((use) => use.id) ?? [];

export const connectionStores = perPipeline<Connections>("conn", connectionsSchema, () => ({
  links: {
    Gmail: { allowed: allUses("Gmail"), waitingSince: 0, checked: "today at 08:00" },
    "Google Calendar": {
      allowed: allUses("Google Calendar"),
      waitingSince: 0,
      checked: "today at 08:00",
    },
  },
  wishes: [],
}));

/** A connection is broken when the one thing it needs is not allowed. */
export function stateOf(connections: Connections, app: AppInfo): LinkState {
  const link = connections.links[app.name];
  if (!link) return "off";
  if (link.waitingSince) return "waiting";
  const needed = app.uses.filter((use) => use.needed);
  return needed.every((use) => link.allowed.includes(use.id)) ? "on" : "broken";
}

const isMail = (name: string) => MAIL_APPS.some((app) => app.name === name);

/** The mailbox in use, or the first one we offer while none is connected. */
export const mailApp = ({ links }: Connections): AppInfo =>
  MAIL_APPS.find((app) => links[app.name]) ?? MAIL_APPS[0];

/** The apps to show. The other mailbox is left out while one is connected. */
export const shownApps = (connections: Connections): AppInfo[] => {
  const mail = mailApp(connections);
  return APPS.filter((app) => !isMail(app.name) || app === mail || !connections.links[mail.name]);
};

/** A new mailbox takes the place of the old one. */
const linksBeside = ({ links }: Connections, name: string) =>
  isMail(name) ? Object.fromEntries(Object.entries(links).filter(([key]) => !isMail(key))) : links;

function change(
  pipeline: PipelineKey,
  title: string,
  detail: string,
  next: (connections: Connections) => Connections,
): () => void {
  const undoLink = connectionStores.change(pipeline, next);
  const undoLog = changeWork(pipeline, (work) => log(work, title, detail));
  return () => {
    undoLink();
    undoLog();
  };
}

export const connect = (pipeline: PipelineKey, app: AppInfo, allowed: string[], now: number) =>
  change(
    pipeline,
    app.waitsFor ? `You asked to connect ${app.name}` : `You connected ${app.name}`,
    app.waitsFor ? `Waits for ${app.waitsFor}` : app.does,
    (connections) => ({
      ...connections,
      links: {
        ...linksBeside(connections, app.name),
        [app.name]: { allowed, waitingSince: app.waitsFor ? now : 0, checked: momentNow() },
      },
    }),
  );

export const saveUses = (pipeline: PipelineKey, app: AppInfo, allowed: string[]) =>
  change(pipeline, `You changed what ${app.name} lets us do`, app.does, (connections) => {
    const link = connections.links[app.name];
    if (!link) return connections;
    return { ...connections, links: { ...connections.links, [app.name]: { ...link, allowed } } };
  });

export const disconnect = (pipeline: PipelineKey, app: AppInfo) =>
  change(pipeline, `You disconnected ${app.name}`, "We forgot the key to it", (connections) => ({
    ...connections,
    links: Object.fromEntries(
      Object.entries(connections.links).filter(([name]) => name !== app.name),
    ),
  }));

export const answered = (pipeline: PipelineKey, app: AppInfo) =>
  change(pipeline, `${app.name} is connected`, "They said yes", (connections) => {
    const link = connections.links[app.name];
    if (!link) return connections;
    return {
      ...connections,
      links: { ...connections.links, [app.name]: { ...link, waitingSince: 0 } },
    };
  });

export const askFor = (pipeline: PipelineKey, wish: string) =>
  change(pipeline, "You asked for a new connection", wish, (connections) => ({
    ...connections,
    wishes: [...connections.wishes.filter((entry) => entry !== wish), wish],
  }));

export const dropWish = (pipeline: PipelineKey, wish: string) =>
  connectionStores.change(pipeline, (connections) => ({
    ...connections,
    wishes: connections.wishes.filter((entry) => entry !== wish),
  }));
