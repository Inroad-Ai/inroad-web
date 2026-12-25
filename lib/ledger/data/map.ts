import type { Extras, PipelineData, PipelineInfo, SetupStates } from "../types";

export const info: PipelineInfo = {
  key: "map",
  name: "Explore the market",
  icon: "map",
  oneLine: "Name an industry. Get a clear picture of it, what is growing, and who to ask.",
  placeholder: "Name an industry, or ask a question about one",
  example: "I work in marketing. Which parts of health tech are growing?",
  go: "Map this market",
  person: "Bilal Qureshi",
  firstName: "Bilal",
  thing: "health tech",
  unit: "companies",
  unitOne: "company",
  title: "Mapping health tech for Bilal",
  doneTitle: "Remote monitoring is where new companies start",
  draftWord: "question",
  facts: [
    {
      label: "Industry",
      value: "Health tech",
      source: "You told us",
      at: 0.4,
    },
    {
      label: "Question",
      value: "Which parts are growing",
      source: "You told us",
      at: 0.7,
    },
    {
      label: "You are",
      value: "In marketing",
      source: "You told us",
      at: 1,
    },
    {
      label: "Where",
      value: "Anywhere",
      source: "You did not say, so we look everywhere",
      at: 1.6,
    },
    {
      label: "Growing means",
      value: "New companies in the last 12 months",
      source: "Our guess. Change it if it is wrong",
      at: 2.4,
    },
  ],
  logs: [
    {
      at: 0,
      text: "Splitting health tech into parts",
      detail: "5 parts have enough companies to compare",
    },
    {
      at: 1.8,
      text: "Counting companies that started this year",
      detail: "41 found, each with a source",
    },
    {
      at: 4.4,
      text: "Reading what changed lately",
      detail: "3 changes that matter in marketing",
    },
    {
      at: 7,
      text: "Picking companies worth knowing",
      detail: "6 that show where it is going",
    },
    {
      at: 9.4,
      text: "Finding someone who knows and writing to them",
      detail: "One question, built on 2 facts",
    },
  ],
  columns: ["Company", "Part", "What it shows", "Newest news"],
  rows: [
    ["Clearwell Clinics", "Remote monitoring", "Clinics now pay per patient", "2 days ago"],
    ["Pulsebridge", "Remote monitoring", "Sells to clinics, not patients", "5 days ago"],
    ["Saffron Health", "Clinic software", "Booking tools become the front door", "1 week ago"],
    ["Stillwater Mind", "Mental health", "Employers pay, not patients", "3 days ago"],
    ["Copper Pharmacy", "Pharmacy", "Home delivery grows in small cities", "2 weeks ago"],
    ["Fairline Cover", "Insurance", "Lower price for healthy habits", "1 month ago"],
  ],
  draft: {
    to: "Farah Nadeem",
    role: "Head of Growth, Clearwell Clinics",
    email: "farah@clearwell.example",
    emailState: "Verified",
    emailNote: "A mail check says this address works",
    subject: "One question about paying per patient",
    greeting: "Hi Farah,",
    groups: [
      {
        title: "What the market shows",
        proofs: [
          {
            id: "M1",
            title: "Where new companies start",
            quote: "14 of the 41 new companies are in remote monitoring.",
            source: "Our count, with 41 links",
          },
          {
            id: "M2",
            title: "How they pay",
            quote: "From September, clinics pay for each patient watched.",
            source: "Clearwell pricing page",
          },
        ],
      },
      {
        title: "About you",
        proofs: [
          {
            id: "Y1",
            title: "Why you ask",
            quote: "Works in marketing. Wants to know what is growing.",
            source: "You told us",
          },
        ],
      },
    ],
    body: [
      {
        text: "I counted new health companies this year, and 14 of 41 are in remote monitoring.",
        proofId: "M1",
      },
      {
        text: "Your clinics moved to paying per patient in September.",
        proofId: "M2",
      },
      {
        text: "I work in marketing and want to understand what is really growing.",
        proofId: "Y1",
      },
      {
        text: "What made you change?",
        proofId: "",
      },
    ],
    short: [
      {
        text: "Your clinics moved to paying per patient in September.",
        proofId: "M2",
      },
      {
        text: "I work in marketing and want to understand why.",
        proofId: "Y1",
      },
      {
        text: "What made you change?",
        proofId: "",
      },
    ],
    leftOut: {
      text: "Clearwell lost a manager in November.",
      reason: "Left out. It is about a person, not about the market.",
    },
  },
  firstMenu: [
    {
      name: "Market map",
      icon: "map",
    },
    {
      name: "Companies",
      icon: "build",
      count: 6,
    },
    {
      name: "Questions",
      icon: "chat",
    },
  ],
  firstApprovals: [
    {
      title: "Question to Farah Nadeem",
      why: "Clearwell changed how it charges",
      label: "Read the question",
    },
    {
      title: "Watch remote monitoring?",
      why: "We tell you when something changes",
      label: "Decide",
    },
    {
      title: "Read the short brief",
      why: "One page, 12 sources",
      label: "Read it",
    },
  ],
  parts: [
    {
      name: "Remote monitoring",
      count: 14,
    },
    {
      name: "Clinic software",
      count: 11,
    },
    {
      name: "Mental health",
      count: 8,
    },
    {
      name: "Pharmacy",
      count: 5,
    },
    {
      name: "Insurance",
      count: 3,
    },
  ],
  news: [
    {
      text: "Clinics now pay per patient watched",
      source: "Pricing page, Clearwell Clinics",
    },
    {
      text: "Employers buy mental health for staff",
      source: "3 press releases since October",
    },
    {
      text: "Pharmacies stopped paying for ads",
      source: "Trade news, 11 Dec",
    },
  ],
};

export const data: PipelineData = {
  pageNames: {
    list: "Companies",
    write: "Questions",
    board: "Questions",
  },
  verbs: {
    check: "Check what changed",
    more: "Map another part",
    add: "Add a company I know",
    download: "Download as a sheet",
    updated: "Counted again today at 08:10. We count again tomorrow at 08:00",
  },
  river: [
    {
      name: "Pages read",
      count: 340,
      tip: "Company pages, news and registers",
    },
    {
      name: "Companies",
      count: 41,
      tip: "Started in the last 12 months",
    },
    {
      name: "Worth knowing",
      count: 14,
      tip: "Show where the market goes",
    },
    {
      name: "Changes",
      count: 9,
      tip: "Something moved since you started",
    },
    {
      name: "Questions",
      count: 9,
      tip: "Written to people who know",
    },
    {
      name: "Answers",
      count: 4,
      tip: "They told you why",
    },
  ],
  goal: {
    name: "Know which part is growing, and why",
    done: 4,
    total: 5,
  },
  greeting: "Three more companies changed how they charge",
  hero: {
    tag: "New since Friday",
    title: "Paying per patient is spreading",
    quote: "",
    who: "9 of 14 companies now charge this way, up from 2 in&nbsp;September.",
    note: "Farah Nadeem told you why this morning.",
    button: "See what changed",
    person: "Farah Nadeem",
    chart: [2, 2, 3, 5, 6, 9],
  },
  working: [
    {
      title: "Reading 12 price pages",
      detail: "7 of 12 read",
      icon: "flow",
    },
    {
      title: "Counting new companies",
      detail: "Clinic software",
      icon: "bars",
    },
  ],
  week: [
    {
      day: "Mon 4",
      text: "Farah answered",
      tone: "now",
    },
    {
      day: "Tue 5",
      text: "",
      tone: "",
    },
    {
      day: "Wed 6",
      text: "New figures from the register",
      tone: "",
    },
    {
      day: "Thu 7",
      text: "Your brief is due",
      tone: "am",
    },
    {
      day: "Fri 8",
      text: "Health Tech Day",
      tone: "call",
    },
  ],
  approvals: [
    {
      title: "Farah Nadeem answered you",
      why: "Adds one fact to your brief",
      label: "Read the answer",
      action: {
        kind: "page",
        page: "reply",
      },
    },
    {
      title: "Question to Omar Haddad",
      why: "Why Pulsebridge sells to clinics only",
      label: "Read the question",
      action: {
        kind: "page",
        page: "write",
      },
    },
    {
      title: "Two sources disagree",
      why: "How many joined Stillwater Mind?",
      label: "Pick one",
      action: {
        kind: "page",
        page: "changes",
      },
    },
  ],
  items: [
    {
      index: 0,
      id: "clearwell-clinics",
      name: "Clearwell Clinics",
      sub: "Remote monitoring",
      why: "Clinics pay for each patient",
      fit: "Remote monitoring",
      started: "2019",
      people: "320",
      change: "Raised in May",
      changedOn: "2 Jan",
      watching: true,
    },
    {
      index: 1,
      id: "pulsebridge",
      name: "Pulsebridge",
      sub: "Remote monitoring",
      why: "Sells to clinics, not to patients",
      fit: "Remote monitoring",
      started: "2022",
      people: "85",
      change: "Raised in October",
      changedOn: "30 Dec",
      watching: true,
    },
    {
      index: 2,
      id: "saffron-health",
      name: "Saffron Health",
      sub: "Clinic software",
      why: "Booking tools become the front door",
      fit: "Clinic software",
      started: "2020",
      people: "140",
      change: "Not public",
      changedOn: "28 Dec",
      watching: true,
    },
    {
      index: 3,
      id: "stillwater-mind",
      name: "Stillwater Mind",
      sub: "Mental health",
      why: "Employers pay, not patients",
      fit: "Mental health",
      started: "2021",
      people: "210",
      change: "Raised in March",
      changedOn: "1 Jan",
      watching: true,
    },
    {
      index: 4,
      id: "copper-pharmacy",
      name: "Copper Pharmacy",
      sub: "Pharmacy",
      why: "Home delivery grows in small cities",
      fit: "Pharmacy",
      started: "2018",
      people: "460",
      change: "Not public",
      changedOn: "21 Dec",
      watching: false,
    },
    {
      index: 5,
      id: "fairline-cover",
      name: "Fairline Cover",
      sub: "Insurance",
      why: "Lower price for healthy habits",
      fit: "Insurance",
      started: "2017",
      people: "900",
      change: "Raised in 2024",
      changedOn: "4 Dec",
      watching: false,
    },
    {
      index: 6,
      id: "hearth-care",
      name: "Hearth Care",
      sub: "Remote monitoring",
      why: "Watches older people at home",
      fit: "Remote monitoring",
      started: "2025",
      people: "22",
      change: "First money in July",
      changedOn: "3 Jan",
      watching: true,
    },
    {
      index: 7,
      id: "lumen-sleep",
      name: "Lumen Sleep",
      sub: "Remote monitoring",
      why: "Hospitals rent the device",
      fit: "Remote monitoring",
      started: "2024",
      people: "40",
      change: "First money in April",
      changedOn: "29 Dec",
      watching: false,
    },
    {
      index: 8,
      id: "quill-notes",
      name: "Quill Notes",
      sub: "Clinic software",
      why: "Writes the visit summary",
      fit: "Clinic software",
      started: "2025",
      people: "18",
      change: "First money in September",
      changedOn: "2 Jan",
      watching: true,
    },
    {
      index: 9,
      id: "northbay-records",
      name: "Northbay Records",
      sub: "Clinic software",
      why: "One record for many clinics",
      fit: "Clinic software",
      started: "2021",
      people: "120",
      change: "Raised in June",
      changedOn: "18 Dec",
      watching: false,
    },
    {
      index: 10,
      id: "kindred-line",
      name: "Kindred Line",
      sub: "Mental health",
      why: "Text first, talk later",
      fit: "Mental health",
      started: "2024",
      people: "35",
      change: "Not public",
      changedOn: "22 Dec",
      watching: false,
    },
    {
      index: 11,
      id: "parcel-rx",
      name: "Parcel Rx",
      sub: "Pharmacy",
      why: "Pills sorted by day",
      fit: "Pharmacy",
      started: "2023",
      people: "64",
      change: "Raised in January",
      changedOn: "12 Dec",
      watching: false,
    },
    {
      index: 12,
      id: "beacon-heart",
      name: "Beacon Heart",
      sub: "Remote monitoring",
      why: "Charges only when a nurse steps in",
      fit: "Remote monitoring",
      started: "2025",
      people: "16",
      change: "Not public",
      changedOn: "3 Jan",
      watching: true,
    },
    {
      index: 13,
      id: "evergreen-plan",
      name: "Evergreen Plan",
      sub: "Insurance",
      why: "Pays for remote checks",
      fit: "Insurance",
      started: "2016",
      people: "1,300",
      change: "Not public",
      changedOn: "15 Dec",
      watching: false,
    },
  ],
  checks: [],
  views: [
    {
      name: "You watch",
      count: 7,
    },
    {
      name: "New since 2025",
      count: 3,
    },
    {
      name: "Raised money",
      count: 8,
    },
    {
      name: "All",
      count: 14,
    },
  ],
  detail: {
    line: "Watches patients between visits. 320 people.",
    why: "The first to charge clinics for each patient. Eight others copied it since.",
    facts: [
      {
        label: "Part",
        value: "Remote monitoring",
        source: "Their website",
      },
      {
        label: "Started",
        value: "2019",
        source: "Company register",
      },
      {
        label: "Team",
        value: "320 people",
        source: "Careers page",
      },
      {
        label: "Charges",
        value: "For each patient watched",
        source: "Pricing page",
      },
    ],
    quotes: [
      {
        id: "M1",
        text: "From September, clinics pay for each patient watched.",
        source: "Pricing page",
      },
      {
        id: "M2",
        text: "Clinics did not use what they had already paid for.",
        source: "Farah Nadeem, today",
      },
    ],
    people: [
      {
        name: "Farah Nadeem",
        role: "Head of Growth",
        state: "Verified",
      },
      {
        name: "Joel Brandt",
        role: "Runs pricing",
        state: "LinkedIn",
      },
    ],
    activity: [
      {
        time: "Today 07:15",
        text: "Farah answered your question",
      },
      {
        time: "2 Jan",
        text: "New price for small clinics",
      },
      {
        time: "24 Dec",
        text: "Joined your map",
      },
    ],
  },
  draft: {
    to: "Omar Haddad",
    role: "Head of Product, Pulsebridge",
    email: "omar@pulsebridge.example",
    emailState: "Verified",
    emailNote: "A mail check says this address works",
    subject: "Why clinics, not patients?",
    greeting: "Hi Omar,",
    groups: [
      {
        title: "What the market shows",
        proofs: [
          {
            id: "M1",
            title: "Who they sell to",
            quote: "We work with clinics only.",
            source: "Pulsebridge home page",
          },
          {
            id: "M2",
            title: "What others do",
            quote: "9 of 14 companies now charge clinics for each patient.",
            source: "Our count, with 14 links",
          },
        ],
      },
      {
        title: "About you",
        proofs: [
          {
            id: "Y1",
            title: "Why you ask",
            quote: "Works in marketing. Wants to know what is growing.",
            source: "You told us",
          },
        ],
      },
    ],
    body: [
      {
        text: "Your home page says you work with clinics only.",
        proofId: "M1",
      },
      {
        text: "Of 14 companies like yours, 9 now charge clinics for each patient.",
        proofId: "M2",
      },
      {
        text: "I work in marketing and want to know why.",
        proofId: "Y1",
      },
      {
        text: "Did you ever try to sell to patients?",
        proofId: "",
      },
    ],
    short: [
      {
        text: "Your home page says you work with clinics only.",
        proofId: "M1",
      },
      {
        text: "I want to understand why the money sits with clinics.",
        proofId: "Y1",
      },
      {
        text: "Did you ever try to sell to patients?",
        proofId: "",
      },
    ],
    leftOut: {
      text: "Pulsebridge closed an office in November.",
      reason: "Left out. It is not part of your question.",
    },
  },
  board: [
    {
      id: "written",
      name: "Written",
      sub: "Waits for your yes",
      cards: [
        {
          id: "omar-haddad",
          name: "Omar Haddad",
          sub: "Why clinics and not patients?",
          label: "Read the question",
          action: {
            kind: "page",
            page: "write",
          },
          when: "Today",
          tone: "",
        },
        {
          id: "vera-lund",
          name: "Vera Lund",
          sub: "What does a new clinic cost you?",
          label: "Read the question",
          action: {
            kind: "page",
            page: "write",
          },
          when: "3 Jan",
          tone: "",
        },
        {
          id: "sam-okoro",
          name: "Sam Okoro",
          sub: "Do nurses like it?",
          label: "Read the question",
          action: {
            kind: "page",
            page: "write",
          },
          when: "3 Jan",
          tone: "",
        },
      ],
      more: 0,
    },
    {
      id: "asked",
      name: "Asked",
      sub: "One reminder, never two",
      cards: [
        {
          id: "dr-lin-wei",
          name: "Dr Lin Wei",
          sub: "Would you pay per patient?",
          label: "",
          action: {
            kind: "none",
          },
          when: "4 days",
          tone: "",
        },
        {
          id: "paulo-reis",
          name: "Paulo Reis",
          sub: "Which part is too full?",
          label: "",
          action: {
            kind: "none",
          },
          when: "3 days",
          tone: "",
        },
      ],
      more: 0,
    },
    {
      id: "answered",
      name: "Answered",
      sub: "Read, then keep or skip",
      cards: [
        {
          id: "farah-nadeem",
          name: "Farah Nadeem",
          sub: "“Clinics did not use what they had paid for.”",
          label: "Read the answer",
          action: {
            kind: "page",
            page: "reply",
          },
          when: "Today",
          tone: "bl",
        },
        {
          id: "tess-moran",
          name: "Tess Moran",
          sub: "“Employers ask us for proof, not price.”",
          label: "Read the answer",
          action: {
            kind: "page",
            page: "reply",
          },
          when: "2 Jan",
          tone: "",
        },
      ],
      more: 0,
    },
    {
      id: "in-your-brief",
      name: "In your brief",
      sub: "Adds a fact with a name",
      cards: [
        {
          id: "ade-bello",
          name: "Ade Bello",
          sub: "“Small clinics decide in a week.”",
          label: "See it in the brief",
          action: {
            kind: "page",
            page: "brief",
          },
          when: "31 Dec",
          tone: "gr",
        },
        {
          id: "rhea-kapoor",
          name: "Rhea Kapoor",
          sub: "“Delivery is the only thing that grew.”",
          label: "See it in the brief",
          action: {
            kind: "page",
            page: "brief",
          },
          when: "29 Dec",
          tone: "gr",
        },
      ],
      more: 0,
    },
  ],
  boardNote: "Nobody said no. Two people get a reminder today at 18:00.",
  thread: {
    who: "Farah Nadeem",
    role: "Head of Growth, Clearwell Clinics",
    about: "One question about paying per patient",
    messages: [
      {
        from: "You",
        time: "29 Dec, 09:30",
        text: "I counted new health companies this year, and 14 of 41 are in remote monitoring. Your clinics moved to paying per patient in September. What made you change?",
      },
      {
        from: "Farah Nadeem",
        time: "Today, 07:15",
        text: "Clinics did not use what they had already paid for. Now they pay when a patient is watched, so both sides care. Small clinics said yes in days.",
      },
    ],
    wants: [
      {
        ask: "Explains the change",
        answer: "Clinics paid for things they did not use",
      },
      {
        ask: "New: small clinics decide fast",
        answer: "One more person told you the same",
      },
    ],
    reply: [
      {
        text: "Thank you, Farah. That explains the whole chart.",
        proofId: "M1",
      },
      {
        text: "May I quote you by name in a short brief for my team? I will send it to you first.",
        proofId: "Y1",
      },
    ],
    proofs: [
      {
        id: "M1",
        title: "Your map",
        quote: "9 of 14 now charge for each patient",
      },
      {
        id: "Y1",
        title: "Your brief",
        quote: "Due on Thursday",
      },
    ],
  },
  done: {
    title: "Your answer: remote monitoring, sold to clinics",
    text: "340 pages, 41 companies and 4 people behind it.",
    who: "Farah Nadeem",
    steps: [
      {
        when: "24 Dec",
        title: "Asked",
        detail: "What is growing?",
      },
      {
        when: "24 Dec",
        title: "Mapped",
        detail: "5 parts, 41 companies",
      },
      {
        when: "29 Dec",
        title: "Questions",
        detail: "9 written, 6 asked",
      },
      {
        when: "4 Jan",
        title: "Answers",
        detail: "4 people told you why",
      },
      {
        when: "7 Jan",
        title: "Brief",
        detail: "Ready to share",
      },
    ],
    quote: {
      text: "Small clinics said yes in days.",
      from: "Farah Nadeem, Clearwell Clinics",
    },
    next: [
      {
        title: "Find customers in remote monitoring",
        detail: "212 small clinics to start with",
        label: "Open Find customers",
        action: {
          kind: "add",
          pipeline: "find",
        },
        icon: "build",
      },
      {
        title: "Meet people who know it",
        detail: "Six founders say they are open to talk",
        label: "Open Meet people",
        action: {
          kind: "add",
          pipeline: "meet",
        },
        icon: "ppl",
      },
      {
        title: "Find a marketing job there",
        detail: "11 open now",
        label: "Open Find a job",
        action: {
          kind: "add",
          pipeline: "job",
        },
        icon: "case",
      },
    ],
    side: {
      title: "Before you share",
      points: [
        {
          title: "Ask Farah about the quote",
          detail: "Written",
        },
        {
          title: "One number is a week old",
          detail: "We check it on Wednesday",
        },
      ],
    },
  },
  report: {
    title: "Remote monitoring grew the most",
    trend: {
      title: "New companies each quarter",
      unit: "Companies",
      points: [
        {
          label: "Q1",
          first: 7,
          second: 2,
        },
        {
          label: "Q2",
          first: 9,
          second: 3,
        },
        {
          label: "Q3",
          first: 11,
          second: 4,
        },
        {
          label: "Q4",
          first: 14,
          second: 5,
        },
      ],
      firstName: "All parts",
      secondName: "Remote monitoring",
    },
    reasons: {
      title: "How they charge now",
      bars: [
        {
          name: "For each patient",
          label: "9 of 14",
          share: 0.64,
        },
        {
          name: "By the month",
          label: "3 of 14",
          share: 0.21,
        },
        {
          name: "One time",
          label: "2 of 14",
          share: 0.14,
        },
      ],
    },
    speed: {
      title: "How fresh your facts are",
      bars: [
        {
          name: "Prices",
          value: 1,
        },
        {
          name: "News",
          value: 2,
        },
        {
          name: "Team size",
          value: 9,
        },
        {
          name: "Money raised",
          value: 12,
        },
      ],
      unit: "days old",
    },
    leftOut: {
      title: "Where your facts come from",
      bars: [
        {
          name: "Company websites",
          count: 186,
        },
        {
          name: "News",
          count: 74,
        },
        {
          name: "Registers",
          count: 52,
        },
        {
          name: "People you asked",
          count: 4,
        },
      ],
    },
  },
  rules: {
    title: "What counts as growing",
    sliders: [
      {
        name: "New companies this year",
        value: 5,
      },
      {
        name: "Money raised",
        value: 3,
      },
      {
        name: "Open jobs",
        value: 4,
      },
      {
        name: "Prices going up",
        value: 2,
      },
      {
        name: "News",
        value: 1,
      },
    ],
    never: ["Ads and paid lists", "Pages older than a year"],
    preview: ["Remote monitoring", "Clinic software", "Mental health", "Pharmacy", "Insurance"],
  },
  knows: [
    {
      title: "You told us",
      facts: [
        {
          text: "You work in marketing",
          from: "On 24 Dec",
        },
        {
          text: "You want to know what is growing",
          from: "On 24 Dec",
        },
        {
          text: "Your brief is due on Thursday",
          from: "On 2 Jan",
        },
      ],
    },
    {
      title: "We read it",
      facts: [
        {
          text: "41 companies started this year",
          from: "Company registers",
        },
        {
          text: "9 of 14 charge per patient",
          from: "Price pages",
        },
        {
          text: "Employers buy mental health",
          from: "3 press releases",
        },
      ],
    },
    {
      title: "Our guess",
      facts: [
        {
          text: "You may want a job in health",
          from: "You opened 4 career pages",
        },
        {
          text: "You like charts more than text",
          from: "You saved 5 charts",
        },
        {
          text: "Clinics interest you most",
          from: "Half of your questions",
        },
      ],
    },
  ],
  answer: {
    question: "Which part is still easy to enter?",
    steps: ["Compared your 5 parts", "Checked new companies and money raised"],
    html: "<b>Clinic software</b>. It grows almost as fast as remote monitoring, and new companies there need little money: the last three started with fewer than 20 people.",
    chart: {
      title: "New companies this year",
      bars: [
        {
          name: "Remote monitoring",
          value: 14,
          total: 14,
        },
        {
          name: "Clinic software",
          value: 11,
          total: 14,
        },
        {
          name: "Mental health",
          value: 8,
          total: 14,
        },
        {
          name: "Pharmacy",
          value: 5,
          total: 14,
        },
        {
          name: "Insurance",
          value: 3,
          total: 14,
        },
      ],
    },
    cards: [
      {
        name: "Quill Notes",
        why: "18 people, started in 2025",
      },
      {
        name: "Saffron Health",
        why: "Booking tools become the front door",
      },
    ],
    action: "Add this to my brief",
    followUps: ["Which part stands still?", "What does it cost to start?", "Show it as a map"],
  },
  spoken: [
    "What changed in health tech since Friday?",
    "Three companies now charge per patient. Farah Nadeem also explained why. Shall I add both to your brief?",
    "Two facts for your brief",
    "Add both",
  ],
  tasks: [
    {
      id: "read-what-farah-said",
      title: "Read what Farah said",
      about: "Clearwell Clinics",
      due: "Today",
      label: "Read the answer",
      action: {
        kind: "page",
        page: "reply",
      },
      now: true,
    },
    {
      id: "pick-the-right-number",
      title: "Pick the right number",
      about: "Stillwater Mind, two sources",
      due: "Today",
      label: "Pick one",
      action: {
        kind: "page",
        page: "changes",
      },
      now: true,
    },
    {
      id: "read-the-question-to-omar",
      title: "Read the question to Omar",
      about: "Pulsebridge",
      due: "Today",
      label: "Read the question",
      action: {
        kind: "page",
        page: "write",
      },
      now: true,
    },
    {
      id: "finish-your-brief",
      title: "Finish your brief",
      about: "2 gaps left",
      due: "Thursday",
      label: "Open the brief",
      action: {
        kind: "page",
        page: "brief",
      },
      now: false,
    },
    {
      id: "remind-dr-lin-wei",
      title: "Read the reminder to Dr Lin Wei",
      about: "One reminder only",
      due: "Today",
      label: "Read the reminder",
      action: {
        kind: "page",
        page: "write",
      },
      now: true,
    },
    {
      id: "remind-paulo-reis",
      title: "Read the reminder to Paulo Reis",
      about: "One reminder only",
      due: "Today",
      label: "Read the reminder",
      action: {
        kind: "page",
        page: "write",
      },
      now: true,
    },
    {
      id: "look-at-the-new-register-figures",
      title: "Look at the new register figures",
      about: "They come on Wednesday",
      due: "Wednesday",
      label: "Tell me when",
      action: {
        kind: "say",
        text: "We tell you on Wednesday",
      },
      now: false,
    },
  ],
  notifications: [
    {
      id: "farah-nadeem-answered",
      title: "Farah Nadeem answered",
      text: "Clinics did not use what they had paid for",
      time: "07:15",
      icon: "chat",
      label: "Read the answer",
      action: {
        kind: "page",
        page: "reply",
      },
      fresh: true,
    },
    {
      id: "three-companies-changed-how-they-charge",
      title: "Three companies changed how they charge",
      text: "All now ask for a price per patient",
      time: "08:10",
      icon: "bars",
      label: "See what changed",
      action: {
        kind: "page",
        page: "changes",
      },
      fresh: true,
    },
    {
      id: "two-sources-disagree",
      title: "Two sources disagree",
      text: "Stillwater Mind: 210 or 260 people?",
      time: "Yesterday",
      icon: "alert",
      label: "Pick one",
      action: {
        kind: "page",
        page: "changes",
      },
      fresh: false,
    },
    {
      id: "beacon-heart-is-new",
      title: "Beacon Heart is new",
      text: "Charges only when a nurse steps in",
      time: "Yesterday",
      icon: "build",
      label: "See the company",
      action: {
        kind: "page",
        page: "list",
      },
      fresh: false,
    },
    {
      id: "your-brief-has-two-gaps",
      title: "Your brief has two gaps",
      text: "We can fill one of them today",
      time: "Fri",
      icon: "file",
      label: "Open the brief",
      action: {
        kind: "page",
        page: "brief",
      },
      fresh: false,
    },
  ],
  history: [
    {
      id: "read-12-price-pages",
      time: "08:10",
      title: "Read 12 price pages",
      detail: "3 changed",
      by: "Price reader",
      action: {
        kind: "page",
        page: "changes",
      },
    },
    {
      id: "farah-nadeem-answered",
      time: "07:15",
      title: "Farah Nadeem answered",
      detail: "Adds one fact to your brief",
      by: "Inbox watcher",
      action: {
        kind: "page",
        page: "reply",
      },
    },
    {
      id: "you-watched-beacon-heart",
      time: "Yesterday 17:40",
      title: "You watched Beacon Heart",
      detail: "We tell you when it changes",
      by: "You",
      action: {
        kind: "undo",
      },
    },
    {
      id: "counted-new-companies",
      time: "Yesterday 08:10",
      title: "Counted new companies",
      detail: "41, two more than before",
      by: "Counter",
      action: {
        kind: "none",
      },
    },
    {
      id: "you-set-the-brief-for-thursday",
      time: "2 Jan",
      title: "You set the brief for Thursday",
      detail: "2 gaps left",
      by: "You",
      action: {
        kind: "none",
      },
    },
    {
      id: "ade-bello-answered",
      time: "31 Dec",
      title: "Ade Bello answered",
      detail: "In your brief, page 1",
      by: "Inbox watcher",
      action: {
        kind: "page",
        page: "brief",
      },
    },
    {
      id: "you-sent-4-questions",
      time: "29 Dec",
      title: "You sent 4 questions",
      detail: "2 answered so far",
      by: "You",
      action: {
        kind: "none",
      },
    },
    {
      id: "drew-the-first-map",
      time: "24 Dec",
      title: "Drew the first map",
      detail: "5 parts, 41 companies",
      by: "Mapper",
      action: {
        kind: "none",
      },
    },
  ],
  live: {
    title: "Checking what changed",
    helpers: [
      {
        name: "Finder",
        does: "Finds new companies",
        spans: [
          {
            start: 0,
            length: 26,
          },
          {
            start: 30,
            length: 26,
          },
        ],
        now: "Reading the company register",
      },
      {
        name: "Price reader",
        does: "Compares price pages",
        spans: [
          {
            start: 4,
            length: 52,
          },
        ],
        now: "7 of 12 pages read",
      },
      {
        name: "Counter",
        does: "Counts and checks twice",
        spans: [
          {
            start: 28,
            length: 20,
          },
        ],
        now: "Clinic software: 11",
      },
      {
        name: "Source checker",
        does: "Finds facts that disagree",
        spans: [
          {
            start: 42,
            length: 10,
          },
        ],
        now: "1 to look at",
      },
      {
        name: "Mapper",
        does: "Draws your map again",
        spans: [],
        now: "Starts when the count is done",
      },
    ],
    page: {
      source: "beaconheart.example, pricing",
      before: "You pay",
      mark: "only when a nurse steps in",
      after: ". No monthly fee.",
    },
    found: [
      {
        name: "Beacon Heart",
        why: "Pays when a nurse steps in",
        fit: "Remote monitoring",
        index: 2,
      },
      {
        name: "Quill Notes",
        why: "Price for each visit",
        fit: "Clinic software",
        index: 1,
      },
      {
        name: "Lumen Sleep",
        why: "",
        fit: "",
        index: 0,
      },
    ],
  },
};

export const states: SetupStates = {
  noSite: {
    title: "Health tech is wide. Where should we start?",
    first: "What do you want to know?",
    firstValue: "Which parts are growing",
    firstFrom: "From what you typed",
    second: "Any part you care about most?",
    secondHint: "For example: remote monitoring",
    choices: ["Remote monitoring", "Clinic software", "Mental health", "All of it"],
    other: "Pick another industry",
  },
  blocked: {
    title: "We cannot open the report you linked",
    text: "It is behind a paywall. We can answer from free sources, or you can add the PDF if you have it.",
    log: "The report is behind a paywall",
    button: "Add the PDF",
  },
  fix: {
    index: 3,
    value: "Pakistan",
    source: "You told us",
  },
  nothing: {
    title: "Too few health companies in Pakistan to compare",
    text: "We found 7 with a public source. A fair picture needs about 20.",
    changes: [
      {
        name: "Add the Gulf",
        adds: "Adds 19 companies",
      },
      {
        name: "Look anywhere",
        adds: "Adds 41 companies",
      },
      {
        name: "Show me the 7 as a list",
        adds: "No comparison, just the list",
      },
    ],
  },
  few: {
    title: "Only 2 companies here have recent news",
    text: "You asked for Pakistan only. Adding the Gulf would add 4.",
    button: "Add the Gulf",
  },
  sourceDown: {
    title: "One news site did not answer",
    text: "We used company pages and press releases instead, and look again in an hour. You do not need to do anything.",
  },
  failed: "Reading the latest news failed on our side. The counts below are safe.",
  sources: [
    {
      name: "Their pricing page",
      when: "Read today",
    },
    {
      name: "Press release",
      when: "2 Sep",
    },
    {
      name: "Company register",
      when: "Read today",
    },
  ],
  near: [
    {
      name: "Copper Pharmacy",
      why: "In Dubai, not Pakistan",
    },
    {
      name: "Saffron Health",
      why: "In Riyadh, not Pakistan",
    },
    {
      name: "Stillwater Mind",
      why: "In London, not Pakistan",
    },
  ],
};

export const extras: Extras = {
  next: [
    {
      when: "Today, 18:00",
      title: "Dr Lin Wei gets a reminder",
      detail: "Doctors answer in the evening",
      label: "Stop it",
      action: {
        kind: "say",
        text: "Stopped. They get nothing",
      },
    },
    {
      when: "Wednesday, 08:00",
      title: "Prices are read again",
      detail: "14 pages, one by one",
      label: "See the last changes",
      action: {
        kind: "page",
        page: "changes",
      },
    },
    {
      when: "Thursday, 09:00",
      title: "Your brief is due",
      detail: "Two parts still need a source",
      label: "Open the brief",
      action: {
        kind: "page",
        page: "brief",
      },
    },
  ],
  reportIdeas: [
    {
      icon: "map",
      title: "Look closer at clinic software",
      why: "Second in growth, cheaper to start",
      label: "Open that part",
      action: {
        kind: "page",
        page: "mmap",
      },
    },
    {
      icon: "chat",
      title: "Ask one more clinic",
      why: "Two people is thin proof",
      label: "Read the question",
      action: {
        kind: "page",
        page: "write",
      },
    },
    {
      icon: "card",
      title: "Watch three more prices",
      why: "9 of 14 now charge per patient",
      label: "See the prices",
      action: {
        kind: "page",
        page: "changes",
      },
    },
  ],
  closeCalls: [
    {
      name: "Fitness apps",
      why: "Not sold to clinics or patients",
      button: "Count them",
    },
    {
      name: "Medical devices",
      why: "Needs approval, other rules",
      button: "Count them",
    },
    {
      name: "Vet clinics",
      why: "Animals, not people",
      button: "Count them",
    },
  ],
  beforeAfter: [
    {
      before: "Digital health is a rapidly evolving space",
      after: "41 companies started this year, 12 more than last year",
      note: "You changed this 4 times",
    },
    {
      before: "Key players are leveraging new models",
      after: "9 of 14 now charge for each patient",
      note: "You cut it every time",
    },
  ],
  questions: [
    {
      ask: "Who reads your brief?",
      why: "A manager needs less detail than a team",
      choices: ["My manager", "My team"],
    },
    {
      ask: "Which country matters most?",
      why: "We count Pakistan and the Gulf now",
      choices: ["Pakistan", "The Gulf"],
    },
    {
      ask: "Do you want to sell or to learn?",
      why: "You opened 4 career pages",
      choices: ["Learn", "Find a job there"],
    },
  ],
  connections: [
    {
      icon: "grid",
      name: "Google Sheets",
      why: "Your numbers as a sheet, always fresh",
    },
    {
      icon: "hash",
      name: "Slack",
      why: "Price changes land where your team reads",
    },
    {
      icon: "file",
      name: "Notion",
      why: "Your brief, with its sources",
    },
  ],
  talk: ["Do all three by voice", "I read each question aloud. You say send, change or skip."],
};
