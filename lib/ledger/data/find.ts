import type { Extras, PipelineData, PipelineInfo, SetupStates } from "../types";

export const info: PipelineInfo = {
  key: "find",
  name: "Find customers",
  icon: "build",
  oneLine: "Paste your website. Get companies that need it, with an email written for each.",
  placeholder: "Paste your website, or say what you sell and who buys it",
  example: "fernlight.example. I want my first ten customers.",
  go: "Find my customers",
  person: "Sara Malik",
  firstName: "Sara",
  thing: "Fernlight",
  unit: "companies",
  unitOne: "company",
  title: "Finding customers for Fernlight",
  doneTitle: "8 companies with a reason to buy now",
  draftWord: "email",
  facts: [
    {
      label: "What you sell",
      value: "Replays what an AI agent did, step by step",
      source: "Home page",
      at: 0.4,
    },
    {
      label: "Who buys it",
      value: "Heads of support",
      source: "Customers page",
      at: 1.6,
    },
    {
      label: "Price",
      value: "From $49 a month for each agent",
      source: "Pricing page",
      at: 2.4,
    },
    {
      label: "Works with",
      value: "Zendesk, Intercom",
      source: "Integrations page",
      at: 3.1,
    },
    {
      label: "Where",
      value: "Anywhere",
      source: "You did not say, so we look everywhere",
      at: 3.6,
    },
  ],
  logs: [
    {
      at: 0,
      text: "Opening fernlight.example",
      detail: "You help support teams check their AI agents",
    },
    {
      at: 1.2,
      text: "Reading your customers page",
      detail: "Heads of support buy it",
    },
    {
      at: 2,
      text: "Reading your pricing page",
      detail: "You charge for each agent, so big support teams matter most",
    },
    {
      at: 3.4,
      text: "Looking for companies with a reason to buy now",
      detail: "8 found, each with a date and a source",
    },
    {
      at: 6,
      text: "Finding who runs support at each one",
      detail: "7 people found, 1 company has no name listed",
    },
    {
      at: 8.6,
      text: "Checking email addresses",
      detail: "5 found, 2 not public",
    },
    {
      at: 10.4,
      text: "Writing your first email",
      detail: "Uses 3 facts, each with its source",
    },
  ],
  columns: ["Company", "Why now", "Fit", "Who to write to", "Email"],
  rows: [
    [
      "Larkspur Hotels",
      "Assistant now answers 4,000 questions a week",
      "Strong",
      "Tomas Berg",
      "Published",
    ],
    ["Harbor Health", "Hiring someone to check AI answers", "Strong", "Priya Raman", "Verified"],
    ["Kestrel Travel", "Added an AI agent to live chat", "Strong", "Ada Moreno", "Verified"],
    ["Tidewater Telecom", "Support team doubled this year", "Good", "Ben Carter", "Verified"],
    ["Marlow Energy", "New head of support this month", "Good", "Elena Ruiz", "Published"],
    ["Copperline Foods", "Moved support to Zendesk", "Good", "Tom Becker", "Not public"],
    ["Pinegrove Schools", "Testing an AI helpdesk", "Good", "Owen Price", "Not public"],
    ["Oakfield Insurance", "AI agent named in annual report", "Partial", "", ""],
  ],
  draft: {
    to: "Tomas Berg",
    role: "Head of Support, Larkspur Hotels",
    email: "tomas@larkspur.example",
    emailState: "Published",
    emailNote: "Listed on their contact page",
    subject: "Checking your assistant’s answers",
    greeting: "Hi Tomas,",
    groups: [
      {
        title: "What Larkspur says",
        proofs: [
          {
            id: "L1",
            title: "New AI assistant",
            quote: "Our assistant now answers 4,000 guest questions a week.",
            source: "Their news page, 9 Dec",
          },
          {
            id: "L2",
            title: "Checking by hand",
            quote: "You will check the assistant’s answers by hand each morning.",
            source: "Their job post, 18 Dec",
          },
        ],
      },
      {
        title: "What you say",
        proofs: [
          {
            id: "F1",
            title: "Your product",
            quote: "See every step an agent took, then fix it in minutes.",
            source: "Your home page",
          },
        ],
      },
    ],
    body: [
      {
        text: "Your assistant now answers about 4,000 guest questions a week.",
        proofId: "L1",
      },
      {
        text: "Your job post says someone will check those answers by hand each morning.",
        proofId: "L2",
      },
      {
        text: "Fernlight replays each answer step by step, so that check takes minutes.",
        proofId: "F1",
      },
      {
        text: "Would you like to see it on ten of your own conversations?",
        proofId: "",
      },
    ],
    short: [
      {
        text: "Your job post says someone will check your assistant’s answers by hand each morning.",
        proofId: "L2",
      },
      {
        text: "Fernlight replays each answer step by step, so that takes minutes.",
        proofId: "F1",
      },
      {
        text: "Want to see it on ten of your own?",
        proofId: "",
      },
    ],
    leftOut: {
      text: "A guest review says the assistant gave a wrong check-in time.",
      reason: "Left out. Pointing at a mistake in a first email can feel rude.",
    },
  },
  firstMenu: [
    {
      name: "Companies",
      icon: "build",
      count: 8,
    },
    {
      name: "Deals",
      icon: "cols",
    },
    {
      name: "Website report",
      icon: "globe",
    },
  ],
  firstApprovals: [
    {
      title: "Email to Tomas Berg",
      why: "Their assistant answers 4,000 questions a week",
      label: "Read the email",
    },
    {
      title: "Email to Priya Raman",
      why: "They are hiring someone to check AI answers",
      label: "Read the email",
    },
    {
      title: "Is Oakfield Insurance a fit?",
      why: "We found no person to write to",
      label: "Decide",
    },
  ],
};

export const data: PipelineData = {
  pageNames: {
    list: "Companies",
    write: "Emails",
    board: "Deals",
  },
  verbs: {
    check: "Check for new companies",
    more: "Find more companies",
    add: "Add a company I know",
    download: "Download this list",
    updated: "Read again today at 08:10. We look again tomorrow at 08:00",
  },
  river: [
    {
      name: "Read",
      count: 212,
      tip: "Companies we opened and read",
    },
    {
      name: "Fit",
      count: 18,
      tip: "Pass at least 3 of your 5 checks",
    },
    {
      name: "Written",
      count: 15,
      tip: "An email is ready or sent",
    },
    {
      name: "Sent",
      count: 9,
      tip: "You pressed send",
    },
    {
      name: "Answered",
      count: 4,
      tip: "They wrote back",
    },
    {
      name: "Customer",
      count: 1,
      tip: "They said yes",
    },
  ],
  goal: {
    name: "Your first ten customers",
    done: 1,
    total: 10,
  },
  greeting: "One reply and six emails wait for you",
  hero: {
    tag: "Priya Raman answered at 08:02",
    title: "Harbor Health asks what it costs",
    quote:
      "This looks useful. What would it cost for 90 support people? And does it work with Zendesk?",
    who: "Head of Support, Harbor Health",
    note: "I wrote an answer from your pricing page.",
    button: "Read my answer",
    person: "Priya Raman",
  },
  working: [
    {
      title: "Reading 6 new companies",
      detail: "2 of 6 read",
      icon: "flow",
    },
    {
      title: "Checking an email address",
      detail: "Marlow Energy",
      icon: "mail",
    },
  ],
  week: [
    {
      day: "Mon 4",
      text: "Answer Priya",
      tone: "now",
    },
    {
      day: "Tue 5",
      text: "2 reminders go out",
      tone: "",
    },
    {
      day: "Wed 6",
      text: "Call with Ada, 15:00",
      tone: "call",
    },
    {
      day: "Thu 7",
      text: "",
      tone: "",
    },
    {
      day: "Fri 8",
      text: "Your weekly report",
      tone: "",
    },
  ],
  approvals: [
    {
      title: "Email to Elena Ruiz",
      why: "Marlow Energy has a new head of support",
      label: "Read the email",
      action: {
        kind: "page",
        page: "write",
      },
    },
    {
      title: "Is Oakfield Insurance a fit?",
      why: "We found no person to write to",
      label: "Decide",
      action: {
        kind: "item",
        index: 17,
      },
    },
    {
      title: "Reminder to Tomas Berg",
      why: "No answer for 9 days",
      label: "Read the reminder",
      action: {
        kind: "page",
        page: "write",
      },
    },
  ],
  items: [
    {
      index: 0,
      id: "harbor-health",
      name: "Harbor Health",
      sub: "Clinics, 1,200 people",
      why: "Hiring someone to check AI answers",
      fit: "Strong",
      checks: [true, true, true, true, true],
      person: "Priya Raman",
      emailState: "Verified",
      stage: "Answered",
      newest: "Today",
    },
    {
      index: 1,
      id: "larkspur-hotels",
      name: "Larkspur Hotels",
      sub: "Hotels, 900 people",
      why: "Assistant now answers 4,000 questions a week",
      fit: "Strong",
      checks: [true, true, true, true, true],
      person: "Tomas Berg",
      emailState: "Published",
      stage: "Sent",
      newest: "26 Dec",
    },
    {
      index: 2,
      id: "kestrel-travel",
      name: "Kestrel Travel",
      sub: "Travel, 400 people",
      why: "Added an AI agent to live chat",
      fit: "Strong",
      checks: [true, true, true, true, true],
      person: "Ada Moreno",
      emailState: "Verified",
      stage: "Call booked",
      newest: "2 Jan",
    },
    {
      index: 3,
      id: "saltbox-retail",
      name: "Saltbox Retail",
      sub: "Shops, 650 people",
      why: "Refund questions doubled after the sale",
      fit: "Strong",
      checks: [true, true, true, true, true],
      person: "Nora Fields",
      emailState: "Verified",
      stage: "Customer",
      newest: "1 Jan",
    },
    {
      index: 4,
      id: "marlow-energy",
      name: "Marlow Energy",
      sub: "Energy, 2,100 people",
      why: "New head of support this month",
      fit: "Good",
      checks: [true, true, false, true, true],
      person: "Elena Ruiz",
      emailState: "Published",
      stage: "Written",
      newest: "Today",
    },
    {
      index: 5,
      id: "willow-air",
      name: "Willow Air",
      sub: "Airline, 3,000 people",
      why: "Customers complain about chat answers",
      fit: "Strong",
      checks: [true, true, true, false, true],
      person: "Hugo Lind",
      emailState: "Verified",
      stage: "Written",
      newest: "3 Jan",
    },
    {
      index: 6,
      id: "tidewater-telecom",
      name: "Tidewater Telecom",
      sub: "Telecom, 5,200 people",
      why: "Support team doubled this year",
      fit: "Good",
      checks: [true, true, false, true, true],
      person: "Ben Carter",
      emailState: "Verified",
      stage: "Sent",
      newest: "29 Dec",
    },
    {
      index: 7,
      id: "juniper-bank",
      name: "Juniper Bank",
      sub: "Bank, 1,800 people",
      why: "Opened a chat for card questions",
      fit: "Good",
      checks: [true, true, true, false, true],
      person: "Lena Fox",
      emailState: "Verified",
      stage: "Answered",
      newest: "30 Dec",
    },
    {
      index: 8,
      id: "copperline-foods",
      name: "Copperline Foods",
      sub: "Food, 700 people",
      why: "Moved support to Zendesk",
      fit: "Good",
      checks: [true, true, true, true, false],
      person: "Tom Becker",
      emailState: "Not public",
      stage: "Sent",
      newest: "28 Dec",
    },
    {
      index: 9,
      id: "redwood-clinics",
      name: "Redwood Clinics",
      sub: "Clinics, 480 people",
      why: "Testing an AI helpdesk",
      fit: "Good",
      checks: [true, false, true, true, true],
      person: "Grace Kim",
      emailState: "Verified",
      stage: "Written",
      newest: "3 Jan",
    },
    {
      index: 10,
      id: "northwind-parcel",
      name: "Northwind Parcel",
      sub: "Delivery, 2,600 people",
      why: "Hiring four people to read chats",
      fit: "Strong",
      checks: [true, true, true, true, true],
      person: "Owen Price",
      emailState: "Published",
      stage: "Written",
      newest: "3 Jan",
    },
    {
      index: 11,
      id: "crestline-cars",
      name: "Crestline Cars",
      sub: "Car hire, 1,100 people",
      why: "New assistant in their app",
      fit: "Good",
      checks: [true, true, false, true, true],
      person: "Nina Shaw",
      emailState: "Verified",
      stage: "Sent",
      newest: "27 Dec",
    },
    {
      index: 12,
      id: "brightwell-dental",
      name: "Brightwell Dental",
      sub: "Clinics, 260 people",
      why: "Uses Intercom since October",
      fit: "Good",
      checks: [true, true, false, true, true],
      person: "James Cole",
      emailState: "Published",
      stage: "Written",
      newest: "2 Jan",
    },
    {
      index: 13,
      id: "amber-insurance",
      name: "Amber Insurance",
      sub: "Insurance, 3,400 people",
      why: "Must keep a record of AI answers",
      fit: "Strong",
      checks: [true, true, false, true, true],
      person: "Clara Voss",
      emailState: "Verified",
      stage: "Sent",
      newest: "30 Dec",
    },
    {
      index: 14,
      id: "stonegate-rail",
      name: "Stonegate Rail",
      sub: "Rail, 4,000 people",
      why: "Chat answers went wrong in the storm",
      fit: "Good",
      checks: [true, true, false, false, true],
      person: "Paul Reyes",
      emailState: "Published",
      stage: "Written",
      newest: "2 Jan",
    },
    {
      index: 15,
      id: "fairmont-foods",
      name: "Fairmont Foods",
      sub: "Food, 900 people",
      why: "Looking for a support tools lead",
      fit: "Partial",
      checks: [true, false, false, false, true],
      person: "Hannah Cole",
      emailState: "Not public",
      stage: "New",
      newest: "Today",
    },
    {
      index: 16,
      id: "pinegrove-schools",
      name: "Pinegrove Schools",
      sub: "Schools, 300 people",
      why: "Testing an AI helpdesk",
      fit: "Partial",
      checks: [true, false, true, false, false],
      person: "Not found",
      emailState: "None",
      stage: "New",
      newest: "Today",
    },
    {
      index: 17,
      id: "oakfield-insurance",
      name: "Oakfield Insurance",
      sub: "Insurance, 1,500 people",
      why: "AI agent named in the annual report",
      fit: "Partial",
      checks: [true, false, false, true, false],
      person: "Not found",
      emailState: "None",
      stage: "New",
      newest: "3 Jan",
    },
  ],
  checks: [
    "Has an AI agent",
    "50 or more in support",
    "Uses Zendesk or Intercom",
    "Sells where you sell",
    "Someone to write to",
  ],
  views: [
    {
      name: "Write to these",
      count: 6,
    },
    {
      name: "Waiting for them",
      count: 5,
    },
    {
      name: "Talking",
      count: 3,
    },
    {
      name: "All",
      count: 18,
    },
  ],
  detail: {
    line: "Runs 38 clinics. 90 people answer patients.",
    why: "They are hiring someone to check AI answers by hand. That is the job your product does.",
    facts: [
      {
        label: "People in support",
        value: "90",
        source: "Their careers page",
      },
      {
        label: "Tools",
        value: "Zendesk",
        source: "Their job post",
      },
      {
        label: "AI agent",
        value: "Since October",
        source: "News page",
      },
      {
        label: "Based in",
        value: "Leeds",
        source: "Contact page",
      },
    ],
    quotes: [
      {
        id: "H1",
        text: "You will read AI answers each day and mark the wrong ones.",
        source: "Job post, 18 Dec",
      },
      {
        id: "H2",
        text: "Our assistant now helps patients book visits.",
        source: "News page, 6 Oct",
      },
    ],
    people: [
      {
        name: "Priya Raman",
        role: "Head of Support",
        state: "Verified",
      },
      {
        name: "Colin Marsh",
        role: "Runs support tools",
        state: "Published",
      },
    ],
    activity: [
      {
        time: "Today 08:02",
        text: "Priya answered",
      },
      {
        time: "28 Dec",
        text: "You sent the first email",
      },
      {
        time: "27 Dec",
        text: "You read and approved it",
      },
      {
        time: "27 Dec",
        text: "We found the job post",
      },
      {
        time: "24 Dec",
        text: "Joined your list",
      },
    ],
  },
  draft: {
    to: "Elena Ruiz",
    role: "Head of Support, Marlow Energy",
    email: "elena@marlow.example",
    emailState: "Published",
    emailNote: "Listed on their team page",
    subject: "Your first month at Marlow",
    greeting: "Hi Elena,",
    groups: [
      {
        title: "What Marlow says",
        proofs: [
          {
            id: "M1",
            title: "New in the job",
            quote: "Elena Ruiz joins to change how we answer customers.",
            source: "News page, 1 Jan",
          },
          {
            id: "M2",
            title: "Already uses AI",
            quote: "Our helper answers questions about your meter day and night.",
            source: "Help page",
          },
        ],
      },
      {
        title: "What you say",
        proofs: [
          {
            id: "F1",
            title: "Your product",
            quote: "See every step an agent took, then fix it in minutes.",
            source: "Your home page",
          },
        ],
      },
    ],
    body: [
      {
        text: "I read that you joined Marlow to change how customers are answered.",
        proofId: "M1",
      },
      {
        text: "Your helper already answers meter questions day and night.",
        proofId: "M2",
      },
      {
        text: "Fernlight shows every step it took, so you can see in a day where it goes wrong.",
        proofId: "F1",
      },
      {
        text: "Would a list of its ten weakest answers help in your first month?",
        proofId: "",
      },
    ],
    short: [
      {
        text: "You joined Marlow to change how customers are answered.",
        proofId: "M1",
      },
      {
        text: "Fernlight shows where your helper goes wrong, step by step.",
        proofId: "F1",
      },
      {
        text: "Want a list of its ten weakest answers?",
        proofId: "",
      },
    ],
    leftOut: {
      text: "Marlow raised prices in November.",
      reason: "Left out. It is not about support, and it may feel like an attack.",
    },
  },
  board: [
    {
      id: "written",
      name: "Written",
      sub: "Waits for your yes",
      cards: [
        {
          id: "marlow-energy",
          name: "Marlow Energy",
          sub: "New head of support",
          label: "Read the email",
          action: {
            kind: "page",
            page: "write",
          },
          when: "Today",
          tone: "",
        },
        {
          id: "willow-air",
          name: "Willow Air",
          sub: "Customers complain about chat",
          label: "Read the email",
          action: {
            kind: "page",
            page: "write",
          },
          when: "3 Jan",
          tone: "",
        },
        {
          id: "northwind-parcel",
          name: "Northwind Parcel",
          sub: "Hiring four chat readers",
          label: "Read the email",
          action: {
            kind: "page",
            page: "write",
          },
          when: "3 Jan",
          tone: "",
        },
        {
          id: "redwood-clinics",
          name: "Redwood Clinics",
          sub: "Testing an AI helpdesk",
          label: "Read the email",
          action: {
            kind: "page",
            page: "write",
          },
          when: "3 Jan",
          tone: "",
        },
        {
          id: "brightwell-dental",
          name: "Brightwell Dental",
          sub: "Uses Intercom since October",
          label: "Read the email",
          action: {
            kind: "page",
            page: "write",
          },
          when: "2 Jan",
          tone: "",
        },
        {
          id: "stonegate-rail",
          name: "Stonegate Rail",
          sub: "Chat went wrong in the storm",
          label: "Read the email",
          action: {
            kind: "page",
            page: "write",
          },
          when: "2 Jan",
          tone: "",
        },
      ],
      more: 0,
    },
    {
      id: "sent",
      name: "Sent",
      sub: "We remind them after 9 days",
      cards: [
        {
          id: "larkspur-hotels",
          name: "Larkspur Hotels",
          sub: "No answer for 9 days",
          label: "Read the reminder",
          action: {
            kind: "page",
            page: "write",
          },
          when: "9 days",
          tone: "am",
        },
        {
          id: "crestline-cars",
          name: "Crestline Cars",
          sub: "Reminder goes tomorrow",
          label: "",
          action: {
            kind: "none",
          },
          when: "8 days",
          tone: "",
        },
        {
          id: "copperline-foods",
          name: "Copperline Foods",
          sub: "Sent by their form",
          label: "",
          action: {
            kind: "none",
          },
          when: "7 days",
          tone: "",
        },
        {
          id: "tidewater-telecom",
          name: "Tidewater Telecom",
          sub: "Opened twice, no answer",
          label: "",
          action: {
            kind: "none",
          },
          when: "6 days",
          tone: "",
        },
        {
          id: "amber-insurance",
          name: "Amber Insurance",
          sub: "Must keep a record of AI answers",
          label: "",
          action: {
            kind: "none",
          },
          when: "5 days",
          tone: "",
        },
      ],
      more: 0,
    },
    {
      id: "answered",
      name: "Answered",
      sub: "Answer within a day",
      cards: [
        {
          id: "harbor-health",
          name: "Harbor Health",
          sub: "Asks for a price",
          label: "Read my answer",
          action: {
            kind: "page",
            page: "reply",
          },
          when: "Today",
          tone: "bl",
        },
        {
          id: "juniper-bank",
          name: "Juniper Bank",
          sub: "Write again in March",
          label: "Set for 1 March",
          action: {
            kind: "say",
            text: "We remind you on 1 March",
          },
          when: "5 days",
          tone: "",
        },
      ],
      more: 0,
    },
    {
      id: "call-booked",
      name: "Call booked",
      sub: "We prepare you",
      cards: [
        {
          id: "kestrel-travel",
          name: "Kestrel Travel",
          sub: "Wed 6 Jan, 15:00",
          label: "Prepare the call",
          action: {
            kind: "page",
            page: "prep",
          },
          when: "In 2 days",
          tone: "bl",
        },
      ],
      more: 0,
    },
    {
      id: "customer",
      name: "Customer",
      sub: "They said yes",
      cards: [
        {
          id: "saltbox-retail",
          name: "Saltbox Retail",
          sub: "Two agents, $98 a month",
          label: "See how it happened",
          action: {
            kind: "page",
            page: "done",
          },
          when: "1 Jan",
          tone: "gr",
        },
      ],
      more: 0,
    },
  ],
  boardNote: "3 said no. Two already use another tool, one has no budget this year.",
  thread: {
    who: "Priya Raman",
    role: "Head of Support, Harbor Health",
    about: "Checking AI answers by hand",
    messages: [
      {
        from: "You",
        time: "28 Dec, 09:00",
        text: "Your job post says the new person will read AI answers each day and mark the wrong ones. Fernlight replays each answer step by step, so that takes minutes. Would you like to see it on ten of your own?",
      },
      {
        from: "Priya Raman",
        time: "Today, 08:02",
        text: "This looks useful. What would it cost for 90 support people? And does it work with Zendesk?",
      },
    ],
    wants: [
      {
        ask: "A price for 90 people",
        answer: "You charge for each AI agent, not for each person",
      },
      {
        ask: "Works with Zendesk?",
        answer: "Yes, it is on your integrations page",
      },
    ],
    reply: [
      {
        text: "Good news: you pay for each AI agent, not for each person. One agent is $49 a month, however many people look at it.",
        proofId: "F1",
      },
      {
        text: "It works with Zendesk. Setting it up takes one login.",
        proofId: "F2",
      },
      {
        text: "Shall I show it on ten of your own answers? Thursday at 11:00 or 15:00 works for me.",
        proofId: "C1",
      },
    ],
    proofs: [
      {
        id: "F1",
        title: "Pricing page",
        quote: "From $49 a month for each agent",
      },
      {
        id: "F2",
        title: "Integrations page",
        quote: "Works with Zendesk and Intercom",
      },
      {
        id: "C1",
        title: "Your calendar",
        quote: "Free Thu 11:00, Thu 15:00, Fri 10:00",
      },
    ],
  },
  prep: {
    who: "Ada Moreno",
    role: "Support Director, Kestrel Travel",
    when: "Wednesday 6 January, 15:00",
    length: "30 minutes",
    goal: "Agree on a two week trial with one agent",
    say: [
      {
        title: "Start with their new chat agent",
        why: "It went live on 12 December",
        proofId: "K1",
      },
      {
        title: "Show one wrong answer about visas",
        why: "Found on their public help chat",
        proofId: "K2",
      },
      {
        title: "Ask who fixes answers today",
        why: "Their job post says nobody owns it",
        proofId: "K3",
      },
    ],
    questions: [
      {
        ask: "Is customer data safe?",
        answer: "You keep it in the EU, 30 days",
        source: "Your privacy page",
      },
      {
        ask: "How long is the setup?",
        answer: "One login, about a day",
        source: "Your help page",
      },
      {
        ask: "Can we stop at any time?",
        answer: "Yes, every month",
        source: "Your pricing page",
      },
      {
        ask: "Does it work with Zendesk?",
        answer: "Yes, and with Intercom",
        source: "Your home page",
      },
    ],
    todo: [
      {
        text: "Open the visa answer in a tab",
        done: true,
      },
      {
        text: "Turn on the demo with their logo",
        done: true,
      },
      {
        text: "Read their last three reviews",
        done: false,
      },
    ],
    about: "Ada has led support for six years. Before Kestrel, Ada ran a night team of 40.",
  },
  done: {
    title: "Saltbox Retail said yes",
    text: "Your first customer. One of ten.",
    who: "Nora Fields",
    steps: [
      {
        when: "22 Dec",
        title: "Found",
        detail: "Refund questions doubled",
      },
      {
        when: "23 Dec",
        title: "Email sent",
        detail: "You approved it",
      },
      {
        when: "27 Dec",
        title: "Answered",
        detail: "Asked for a demo",
      },
      {
        when: "30 Dec",
        title: "Call",
        detail: "25 minutes",
      },
      {
        when: "1 Jan",
        title: "Said yes",
        detail: "Two agents",
      },
    ],
    quote: {
      text: "You had read our refund page. Nobody else did.",
      from: "Nora, in the call",
    },
    next: [
      {
        title: "Thank Nora and send the start guide",
        detail: "Written, two lines",
        label: "Read the thank you",
        action: {
          kind: "page",
          page: "write",
        },
        icon: "mail",
      },
      {
        title: "Ask Nora for one sentence for your website",
        detail: "Your website names no customer yet",
        label: "Read the question",
        action: {
          kind: "page",
          page: "write",
        },
        icon: "globe",
      },
      {
        title: "Find more shops like Saltbox",
        detail: "We know 11 with the same problem",
        label: "Show me the 11",
        action: {
          kind: "page",
          page: "list",
        },
        icon: "search",
      },
    ],
    side: {
      title: "What we learnt",
      points: [
        {
          title: "Shops answer faster than hotels",
          detail: "4 days against 9",
        },
        {
          title: "Refunds are a strong reason",
          detail: "We now look for it first",
        },
      ],
    },
  },
  report: {
    title: "4 of 9 people answered",
    trend: {
      title: "Emails and answers each week",
      unit: "Emails",
      points: [
        {
          label: "14 Dec",
          first: 0,
          second: 0,
        },
        {
          label: "21 Dec",
          first: 4,
          second: 1,
        },
        {
          label: "28 Dec",
          first: 5,
          second: 3,
        },
      ],
      firstName: "Sent",
      secondName: "Answered",
    },
    reasons: {
      title: "Which reason gets answers",
      bars: [
        {
          name: "Refund or complaint problem",
          label: "2 of 2",
          share: 1,
        },
        {
          name: "New AI agent",
          label: "1 of 3",
          share: 0.33,
        },
        {
          name: "Hiring for support",
          label: "1 of 2",
          share: 0.5,
        },
        {
          name: "Moved to a new tool",
          label: "0 of 2",
          share: 0.02,
        },
      ],
    },
    speed: {
      title: "How long they take to answer",
      bars: [
        {
          name: "Saltbox Retail",
          value: 4,
        },
        {
          name: "Kestrel Travel",
          value: 5,
        },
        {
          name: "Harbor Health",
          value: 7,
        },
        {
          name: "Juniper Bank",
          value: 6,
        },
      ],
      unit: "days",
    },
    leftOut: {
      title: "Left out this month, and why",
      bars: [
        {
          name: "No AI agent",
          count: 121,
        },
        {
          name: "Too small",
          count: 44,
        },
        {
          name: "Already a rival tool",
          count: 18,
        },
        {
          name: "Where you do not sell",
          count: 11,
        },
      ],
    },
  },
  rules: {
    title: "Who we pick",
    sliders: [
      {
        name: "Has an AI agent today",
        value: 5,
      },
      {
        name: "Hiring for support",
        value: 4,
      },
      {
        name: "Complaints about chat",
        value: 5,
      },
      {
        name: "Size of the support team",
        value: 3,
      },
      {
        name: "New head of support",
        value: 2,
      },
    ],
    never: ["Schools", "Public offices"],
    preview: [
      "Willow Air",
      "Stonegate Rail",
      "Northwind Parcel",
      "Harbor Health",
      "Amber Insurance",
    ],
  },
  knows: [
    {
      title: "You told us",
      facts: [
        {
          text: "You sell to heads of support",
          from: "On 22 Dec",
        },
        {
          text: "No emails on Friday",
          from: "On 27 Dec",
        },
        {
          text: "Do not name other customers",
          from: "On 28 Dec",
        },
      ],
    },
    {
      title: "We read it",
      facts: [
        {
          text: "$49 a month for each agent",
          from: "Your pricing page",
        },
        {
          text: "Works with Zendesk and Intercom",
          from: "Your integrations page",
        },
        {
          text: "No customer named on your site",
          from: "Your home page",
        },
      ],
    },
    {
      title: "Our guess",
      facts: [
        {
          text: "You like short emails",
          from: "You cut 5 of 6 drafts",
        },
        {
          text: "Shops suit you better than hotels",
          from: "2 answers of 2",
        },
        {
          text: "You prefer calls after 11:00",
          from: "Your calendar",
        },
      ],
    },
  ],
  answer: {
    question: "Which companies should I write to this week?",
    steps: ["Read your 18 companies", "Looked at who answered before"],
    html: "Start with <b>Willow Air</b> and <b>Northwind Parcel</b>. Both have a problem with chat answers right now. That reason got 2 answers out of 2.",
    chart: {
      title: "Reasons that got an answer",
      bars: [
        {
          name: "Complaint or refund problem",
          value: 2,
          total: 2,
        },
        {
          name: "Hiring for support",
          value: 1,
          total: 2,
        },
        {
          name: "New AI agent",
          value: 1,
          total: 3,
        },
        {
          name: "Moved to a new tool",
          value: 0,
          total: 2,
        },
      ],
    },
    cards: [
      {
        name: "Willow Air",
        why: "Customers complain about chat answers",
      },
      {
        name: "Northwind Parcel",
        why: "Hiring four people to read chats",
      },
    ],
    action: "Open both emails",
    followUps: ["Why not Stonegate Rail?", "Write to both now", "Make this a weekly plan"],
  },
  spoken: [
    "Leave out schools and show me who I should write to first",
    "Done. Schools are out. Willow Air is first: customers complained about their chat three times this week.",
    "Willow Air",
    "Read the email",
  ],
  tasks: [
    {
      id: "answer-priya-about-the-price",
      title: "Answer Priya about the price",
      about: "Harbor Health",
      due: "Today",
      label: "Read my answer",
      action: {
        kind: "page",
        page: "reply",
      },
      now: true,
    },
    {
      id: "read-the-email-to-elena",
      title: "Read the email to Elena",
      about: "Marlow Energy",
      due: "Today",
      label: "Read the email",
      action: {
        kind: "page",
        page: "write",
      },
      now: true,
    },
    {
      id: "decide-on-oakfield-insurance",
      title: "Decide on Oakfield Insurance",
      about: "No person found",
      due: "Today",
      label: "Decide",
      action: {
        kind: "item",
        index: 17,
      },
      now: true,
    },
    {
      id: "prepare-the-call-with-ada",
      title: "Prepare the call with Ada",
      about: "Kestrel Travel",
      due: "Tomorrow",
      label: "Prepare the call",
      action: {
        kind: "page",
        page: "prep",
      },
      now: false,
    },
    {
      id: "name-one-customer-on-your-website",
      title: "Name one customer on your website",
      about: "Buyers look for one",
      due: "This week",
      label: "See the fix",
      action: {
        kind: "page",
        page: "site",
      },
      now: false,
    },
    {
      id: "write-to-lena-again",
      title: "Write to Lena again",
      about: "Juniper Bank",
      due: "1 March",
      label: "Change the date",
      action: {
        kind: "say",
        text: "Pick a new date",
      },
      now: false,
    },
  ],
  notifications: [
    {
      id: "priya-raman-answered",
      title: "Priya Raman answered",
      text: "Asks what it costs for 90 people",
      time: "08:02",
      icon: "chat",
      label: "Read my answer",
      action: {
        kind: "page",
        page: "reply",
      },
      fresh: true,
    },
    {
      id: "your-call-with-ada-is-on-wednesday",
      title: "Your call with Ada is on Wednesday",
      text: "15:00, 30 minutes. Your notes are ready",
      time: "07:50",
      icon: "cal",
      label: "Prepare the call",
      action: {
        kind: "page",
        page: "prep",
      },
      fresh: true,
    },
    {
      id: "marlow-energy-has-a-new-head-of-support",
      title: "Marlow Energy has a new head of support",
      text: "We wrote to Elena Ruiz for you to read",
      time: "Yesterday",
      icon: "bell",
      label: "Read the email",
      action: {
        kind: "page",
        page: "write",
      },
      fresh: false,
    },
    {
      id: "copperline-foods-changed-its-form",
      title: "Copperline Foods changed its form",
      text: "Your reminder could not go. You can copy it",
      time: "Sat",
      icon: "alert",
      label: "Copy and open their form",
      action: {
        kind: "say",
        text: "Copied. Their form opens in a new tab",
      },
      fresh: false,
    },
    {
      id: "two-companies-left-your-list",
      title: "Two companies left your list",
      text: "They closed their chat",
      time: "Fri",
      icon: "build",
      label: "See both",
      action: {
        kind: "page",
        page: "list",
      },
      fresh: false,
    },
  ],
  history: [
    {
      id: "read-6-new-companies",
      time: "08:10",
      title: "Read 6 new companies",
      detail: "2 fit, 4 left out",
      by: "Finder",
      action: {
        kind: "none",
      },
    },
    {
      id: "priya-raman-answered",
      time: "08:02",
      title: "Priya Raman answered",
      detail: "We wrote an answer for you",
      by: "Writer",
      action: {
        kind: "page",
        page: "reply",
      },
    },
    {
      id: "checked-3-email-addresses",
      time: "07:58",
      title: "Checked 3 email addresses",
      detail: "2 work, 1 is not public",
      by: "Email checker",
      action: {
        kind: "none",
      },
    },
    {
      id: "you-kept-the-email-to-hugo-lind-for-later",
      time: "Yesterday 18:20",
      title: "You kept the email to Hugo Lind for later",
      detail: "It waits for you in Emails",
      by: "You",
      action: {
        kind: "none",
      },
    },
    {
      id: "you-changed-a-rule",
      time: "Yesterday 18:12",
      title: "You changed a rule",
      detail: "No emails on Friday",
      by: "You",
      action: {
        kind: "undo",
      },
    },
    {
      id: "read-9-new-companies",
      time: "Yesterday 08:10",
      title: "Read 9 new companies",
      detail: "3 fit, 6 left out",
      by: "Finder",
      action: {
        kind: "none",
      },
    },
    {
      id: "booked-a-call-with-ada-moreno",
      time: "2 Jan",
      title: "Booked a call with Ada Moreno",
      detail: "In your calendar",
      by: "You",
      action: {
        kind: "none",
      },
    },
    {
      id: "saltbox-retail-became-a-customer",
      time: "1 Jan",
      title: "Saltbox Retail became a customer",
      detail: "Moved to Customer",
      by: "You",
      action: {
        kind: "none",
      },
    },
  ],
  live: {
    title: "Looking for new companies",
    helpers: [
      {
        name: "Finder",
        does: "Finds companies",
        spans: [
          {
            start: 0,
            length: 30,
          },
          {
            start: 34,
            length: 22,
          },
        ],
        now: "Reading Bluebird Hotels",
      },
      {
        name: "Reader",
        does: "Reads their pages",
        spans: [
          {
            start: 8,
            length: 40,
          },
        ],
        now: "Opening the job page",
      },
      {
        name: "People finder",
        does: "Finds who to write to",
        spans: [
          {
            start: 30,
            length: 18,
          },
        ],
        now: "Waits for the reader",
      },
      {
        name: "Email checker",
        does: "Checks addresses",
        spans: [
          {
            start: 44,
            length: 10,
          },
        ],
        now: "Checking elena@marlow.example",
      },
      {
        name: "Writer",
        does: "Writes your email",
        spans: [],
        now: "Starts when a person is found",
      },
    ],
    page: {
      source: "bluebird.example, careers",
      before: "We are looking for a",
      mark: "support quality lead",
      after: "to read chats with our new assistant.",
    },
    found: [
      {
        name: "Bluebird Hotels",
        why: "Hiring to check chats",
        fit: "Strong",
        index: 2,
      },
      {
        name: "Maple Street Bank",
        why: "New assistant in November",
        fit: "Good",
        index: 1,
      },
      {
        name: "Cedar Mobile",
        why: "",
        fit: "",
        index: 0,
      },
    ],
  },
};

export const states: SetupStates = {
  noSite: {
    title: "No website yet? Two answers are enough",
    first: "What does it do?",
    firstValue: "Replays what an AI agent did, step by step",
    firstFrom: "From what you typed",
    second: "Who buys it?",
    secondHint: "For example: heads of support",
    choices: ["Support teams", "Banks and insurers", "AI consultants"],
    other: "I have a website",
  },
  blocked: {
    title: "We cannot open fernlight.example",
    text: "The site asks for a human check, and we do not go around it. Two short answers are enough to go on.",
    log: "The site asks for a human check",
    button: "Try the website again",
  },
  fix: {
    index: 4,
    value: "Pakistan",
    source: "You told us",
  },
  nothing: {
    title: "No company in Pakistan fits all of this yet",
    text: "We read 212 companies. Most have no AI agent for customers yet.",
    changes: [
      {
        name: "Look in the Gulf too",
        adds: "Adds 9 companies",
      },
      {
        name: "Look anywhere",
        adds: "Adds 31 companies",
      },
      {
        name: "Include teams that plan an AI agent",
        adds: "Adds 6 companies",
      },
    ],
  },
  few: {
    title: "Only 2 companies fit exactly",
    text: "You asked for Pakistan only. Looking in the Gulf too would add 9.",
    button: "Look in the Gulf too",
  },
  sourceDown: {
    title: "Job boards did not answer",
    text: "We used company websites instead, and look again in an hour. You do not need to do anything.",
  },
  failed: "Finding people failed on our side. The companies below are safe.",
  sources: [
    {
      name: "Their news page",
      when: "9 Dec",
    },
    {
      name: "Their job post",
      when: "18 Dec",
    },
    {
      name: "Their contact page",
      when: "Read today",
    },
  ],
  near: [
    {
      name: "Marlow Energy",
      why: "In Dubai, not Pakistan",
    },
    {
      name: "Copperline Foods",
      why: "In Karachi, but no AI agent yet",
    },
    {
      name: "Tidewater Telecom",
      why: "In Doha, not Pakistan",
    },
  ],
};

export const extras: Extras = {
  next: [
    {
      when: "Today, 14:00",
      title: "Tomas gets a reminder",
      detail: "It goes if nothing comes before",
      label: "Stop it",
      action: {
        kind: "say",
        text: "Stopped. Tomas gets nothing",
      },
    },
    {
      when: "Tomorrow, 08:00",
      title: "New companies, if any fit",
      detail: "Two or three on a normal day",
      label: "Change the time",
      action: {
        kind: "setting",
        index: 1,
      },
    },
    {
      when: "Wednesday, 14:30",
      title: "Your call with Ada starts soon",
      detail: "With your three points",
      label: "See the points",
      action: {
        kind: "page",
        page: "prep",
      },
    },
  ],
  reportIdeas: [
    {
      icon: "mail",
      title: "Write to Willow Air first",
      why: "Same refund reason that got 2 of 2",
      label: "Read the email",
      action: {
        kind: "page",
        page: "write",
      },
    },
    {
      icon: "clock",
      title: "Send before 10:00",
      why: "3 of 4 answers came to morning emails",
      label: "Send mornings only",
      action: {
        kind: "say",
        text: "Emails now go out from 08:00 to 10:00",
      },
    },
    {
      icon: "build",
      title: "Look for more shops",
      why: "They answer in 4 days, others need 6",
      label: "Find more shops",
      action: {
        kind: "panel",
        panel: "more",
      },
    },
  ],
  closeCalls: [
    {
      name: "Elmhurst Schools",
      why: "You leave out schools",
      button: "Let it in",
    },
    {
      name: "Ferndale Foods",
      why: "Only 12 people in support",
      button: "Let it in",
    },
    {
      name: "Vista Homes",
      why: "Already uses another tool",
      button: "Ask in June",
    },
  ],
  beforeAfter: [
    {
      before: "We would love to show you our solution",
      after: "Want a list of its ten weakest answers?",
      note: "You changed this 4 times",
    },
    {
      before: "I hope this email finds you well",
      after: "Your job post says someone will check answers by hand",
      note: "You cut it every time",
    },
  ],
  questions: [
    {
      ask: "Do you give a free trial?",
      why: "3 companies asked. We could not say.",
      choices: ["Yes, two weeks", "No"],
    },
    {
      ask: "Who is your happiest customer?",
      why: "We can name them when you allow it",
      choices: ["Saltbox Retail", "Nobody yet"],
    },
    {
      ask: "Which countries can you serve?",
      why: "We found 6 companies outside the UK",
      choices: ["Anywhere", "Only the UK"],
    },
  ],
  connections: [
    {
      icon: "link",
      name: "LinkedIn",
      why: "2 companies have no email. You could write there",
    },
    {
      icon: "grid",
      name: "Google Sheets",
      why: "Your 18 companies as a sheet, always fresh",
    },
    {
      icon: "hash",
      name: "Slack",
      why: "Priya’s answer would have reached you at 08:02",
    },
  ],
  talk: ["Do all three by voice", "I read each one aloud. You say send, change or skip."],
};
