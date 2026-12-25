export type AppName =
  "Gmail" | "Outlook" | "Google Calendar" | "LinkedIn" | "Google Sheets" | "Slack" | "Notion";

export interface AppUse {
  id: string;
  label: string;
  /** Without this one the connection cannot do its work. */
  needed?: boolean;
}

export interface AppInfo {
  name: AppName;
  does: string;
  icon: string;
  tone: string;
  uses: AppUse[];
  never: string[];
  /** Somebody else has to say yes first. */
  waitsFor?: string;
  /** What stops working when the needed use is off. */
  broken: string;
}

const MAIL: Omit<AppInfo, "name" | "tone"> = {
  does: "Send from your address, see answers",
  icon: "mail",
  uses: [
    { id: "send", label: "Send what you approved", needed: true },
    { id: "read", label: "Read answers to those messages" },
  ],
  never: ["Anything else in your inbox"],
  broken: "We cannot send. Your messages wait here, nothing is lost",
};
const GMAIL: AppInfo = { ...MAIL, name: "Gmail", tone: "red" };
/** The mailboxes we can send from. A person uses one of them at a time. */
export const MAIL_APPS: [AppInfo, ...AppInfo[]] = [
  GMAIL,
  { ...MAIL, name: "Outlook", tone: "blue" },
];

export const APPS: AppInfo[] = [
  ...MAIL_APPS,
  {
    name: "Google Calendar",
    does: "Offer free times, prepare calls",
    icon: "cal",
    tone: "blue",
    uses: [
      { id: "free", label: "See when you are free", needed: true },
      { id: "add", label: "Add a call you agreed to" },
    ],
    never: ["Names or notes of your other meetings"],
    broken: "We cannot see when you are free, so we offer no times",
  },
  {
    name: "LinkedIn",
    does: "Copy a message, open the person",
    icon: "link",
    tone: "navy",
    uses: [{ id: "open", label: "Open the page of a person on your list", needed: true }],
    never: ["Your messages there", "Sending anything for you"],
    broken: "We cannot open people there",
  },
  {
    name: "Google Sheets",
    does: "Your lists as a sheet, always fresh",
    icon: "grid",
    tone: "green",
    uses: [
      { id: "make", label: "Make one new sheet and keep it fresh", needed: true },
      { id: "back", label: "Bring your changes in that sheet back here" },
    ],
    never: ["Your other sheets and files"],
    broken: "We cannot write the sheet, so it is getting old",
  },
  {
    name: "Slack",
    does: "Answers land in a channel",
    icon: "hash",
    tone: "plum",
    uses: [
      { id: "post", label: "Post in the one channel you choose", needed: true },
      { id: "alerts", label: "Tell the channel when somebody answers" },
    ],
    never: ["Reading any channel", "Your private messages"],
    waitsFor: "the owner of your Slack",
    broken: "We cannot post, so answers only show here",
  },
  {
    name: "Notion",
    does: "Your brief and notes",
    icon: "file",
    tone: "grey",
    uses: [
      { id: "page", label: "Write in the one page you choose", needed: true },
      { id: "notes", label: "Add your notes after a call" },
    ],
    never: ["Your other pages"],
    broken: "We cannot write in the page, so it is getting old",
  },
];
