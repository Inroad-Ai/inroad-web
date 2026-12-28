/** What Ask offers a founder on the page they are on. Each question stands on its
 * own, since the answer only sees the words asked. */

export interface PageActions {
  page: string;
  questions: string[];
  /** Short labels for things it can also do, each with the request it makes. */
  things: { label: string; request: string }[];
}

const FIND_MORE = { label: "Find more companies", request: "Find more customers for my product" };
const WRITE_THREE = {
  label: "Write 3 emails",
  request: "Write first emails to my 3 best customers who have none yet",
};

const PAGES: (PageActions & { path: string })[] = [
  {
    path: "/deals",
    page: "Deals",
    questions: ["Where do I lose the most deals?", "Who should I remind?", "What closes next?"],
    things: [WRITE_THREE, FIND_MORE],
  },
  {
    path: "/companies",
    page: "Companies",
    questions: [
      "Which companies should I write to this week?",
      "Why is my top company a fit?",
      "Which companies have no person to write to yet?",
    ],
    things: [WRITE_THREE, FIND_MORE],
  },
  {
    path: "/messages",
    page: "Emails",
    questions: [
      "Which emails are waiting for me?",
      "Who has not answered yet?",
      "Who answered, and what did they ask?",
    ],
    things: [WRITE_THREE],
  },
  {
    path: "/overview",
    page: "Home",
    questions: [
      "What should I do today?",
      "Which customers should I contact first?",
      "What did you find?",
    ],
    things: [WRITE_THREE, FIND_MORE],
  },
];

export function pageActions(pathname: string): PageActions | null {
  const found = PAGES.find(
    (entry) => pathname === entry.path || pathname.startsWith(`${entry.path}/`),
  );
  return found ? { page: found.page, questions: found.questions, things: found.things } : null;
}
