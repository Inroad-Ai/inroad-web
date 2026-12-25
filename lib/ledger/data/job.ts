import type { Extras, PipelineData, PipelineInfo, SetupStates } from "../types";

export const info: PipelineInfo = {
  key: "job",
  name: "Find a job",
  icon: "case",
  oneLine: "Add your resume or say the role. Get jobs that fit, and a note to the person hiring.",
  placeholder: "Add your resume, or say the role you want and where",
  example:
    "Final year design student in Lahore. First product design internship, remote or Lahore.",
  go: "Find jobs for me",
  person: "Hamza Raza",
  firstName: "Hamza",
  thing: "you",
  unit: "jobs",
  unitOne: "job",
  title: "Finding internships for Hamza",
  doneTitle: "7 internships fit you",
  draftWord: "note",
  facts: [
    {
      label: "Role",
      value: "Product design intern",
      source: "You told us",
      at: 0.4,
    },
    {
      label: "Where",
      value: "Remote or Lahore",
      source: "You told us",
      at: 0.7,
    },
    {
      label: "Best proof",
      value: "Redesigned a clinic booking app",
      source: "Resume, page 1",
      at: 1.7,
    },
    {
      label: "Tools",
      value: "Figma, user tests, basic HTML",
      source: "Resume, page 1",
      at: 2.4,
    },
    {
      label: "Can start",
      value: "June",
      source: "Resume, page 2",
      at: 3,
    },
  ],
  logs: [
    {
      at: 0,
      text: "Reading your resume",
      detail: "Two projects show real user tests",
    },
    {
      at: 1.4,
      text: "Picking your strongest proof",
      detail: "The clinic booking app fits most design teams",
    },
    {
      at: 2.8,
      text: "Reading job posts from company career pages",
      detail: "7 are open to students and remote or in Lahore",
    },
    {
      at: 5.6,
      text: "Checking what each job asks for",
      detail: "You meet every need on 4 of them",
    },
    {
      at: 8,
      text: "Finding who is hiring",
      detail: "5 names found",
    },
    {
      at: 10,
      text: "Writing your first note",
      detail: "Uses 2 lines from the job and 1 from your resume",
    },
  ],
  columns: ["Job", "Why it fits", "What is missing", "Who is hiring", "Closes"],
  rows: [
    [
      "Product design intern",
      "Quayside Tools",
      "Booking page work, same as your project",
      "Nothing",
      "Mara Lindqvist",
      "12 Jan",
    ],
    [
      "Design intern, mobile",
      "Juniper Pay",
      "Asks for user tests, you ran two",
      "Nothing",
      "Leo Park",
      "9 Jan",
    ],
    ["UX intern", "Saffron Health", "Clinic software, remote", "Nothing", "Aisha Noor", "20 Jan"],
    [
      "Junior designer, summer",
      "Beacon Maps",
      "Small team, Figma",
      "Nothing",
      "Not listed",
      "31 Jan",
    ],
    [
      "Product design intern",
      "Marlow Energy",
      "Remote, open to students",
      "A portfolio site",
      "Ivy Chen",
      "15 Jan",
    ],
    [
      "Brand and web intern",
      "Clover Studio",
      "In Lahore, part time",
      "Brand work",
      "Not listed",
      "6 Jan",
    ],
    [
      "Design systems intern",
      "Atlas Freight",
      "Remote",
      "Design system work",
      "Sam Doyle",
      "28 Jan",
    ],
  ],
  draft: {
    to: "Mara Lindqvist",
    role: "Design Lead, Quayside Tools",
    email: "mara@quayside.example",
    emailState: "Verified",
    emailNote: "A mail check says this address works",
    subject: "Product design internship, one project",
    greeting: "Hi Mara,",
    groups: [
      {
        title: "What the job asks",
        proofs: [
          {
            id: "J1",
            title: "The work",
            quote: "You will redesign our booking page with one engineer.",
            source: "Job post, 16 Dec",
          },
          {
            id: "J2",
            title: "How to apply",
            quote: "Show us one project, not ten.",
            source: "Careers page",
          },
        ],
      },
      {
        title: "What you have done",
        proofs: [
          {
            id: "Y1",
            title: "Your proof",
            quote: "Redesigned a clinic booking app in a team of three.",
            source: "Your resume, page 1",
          },
        ],
      },
    ],
    body: [
      {
        text: "Your post says the intern will redesign the booking page with one engineer.",
        proofId: "J1",
      },
      {
        text: "Last spring I redesigned a clinic booking app in a team of three.",
        proofId: "Y1",
      },
      {
        text: "You ask for one project, so I am sending only that one.",
        proofId: "J2",
      },
      {
        text: "Could I walk you through it in fifteen minutes?",
        proofId: "",
      },
    ],
    short: [
      {
        text: "You ask for one project, so here is mine.",
        proofId: "J2",
      },
      {
        text: "I redesigned a clinic booking app in a team of three.",
        proofId: "Y1",
      },
      {
        text: "Could I walk you through it?",
        proofId: "",
      },
    ],
    leftOut: {
      text: "The post also asks for motion design.",
      reason: "Left out. Your resume does not show it, so we do not claim it.",
    },
  },
  firstMenu: [
    {
      name: "Jobs",
      icon: "case",
      count: 7,
    },
    {
      name: "Applications",
      icon: "cols",
    },
    {
      name: "Your resume",
      icon: "user",
    },
  ],
  firstApprovals: [
    {
      title: "Note to Mara Lindqvist",
      why: "Product design intern, closes 12 Jan",
      label: "Read the note",
    },
    {
      title: "Resume for Juniper Pay",
      why: "Their needs moved to the top",
      label: "Read the resume",
    },
    {
      title: "Add a portfolio link?",
      why: "One good job asks for it",
      label: "Decide",
    },
  ],
};

export const data: PipelineData = {
  pageNames: {
    list: "Jobs",
    write: "Notes",
    board: "Applications",
  },
  verbs: {
    check: "Check for new jobs",
    more: "Find more jobs",
    add: "Add a job I found",
    download: "Download this list",
    updated: "Read again today at 08:10. We look again tomorrow at 08:00",
  },
  river: [
    {
      name: "Read",
      count: 64,
      tip: "Job posts we opened and read",
    },
    {
      name: "Fit",
      count: 14,
      tip: "You meet most of what they ask",
    },
    {
      name: "Ready",
      count: 11,
      tip: "Resume and note are ready or sent",
    },
    {
      name: "Sent",
      count: 7,
      tip: "You pressed send",
    },
    {
      name: "Answered",
      count: 3,
      tip: "They wrote back",
    },
    {
      name: "Offer",
      count: 1,
      tip: "They want you",
    },
  ],
  goal: {
    name: "One internship for June",
    done: 1,
    total: 1,
  },
  greeting: "You have an offer, and one job closes on Wednesday",
  hero: {
    tag: "Mara Lindqvist answered at 07:40",
    title: "Quayside Tools wants to talk to you",
    quote: "I like that you sent one project and not ten. Do you have 30 minutes this week?",
    who: "Design Lead, Quayside Tools",
    note: "I checked your calendar. Three times are free.",
    button: "Pick a time",
    person: "Mara Lindqvist",
  },
  working: [
    {
      title: "Reading 5 new job posts",
      detail: "3 of 5 read",
      icon: "flow",
    },
    {
      title: "Moving your best proof up",
      detail: "Resume for Juniper Pay",
      icon: "file",
    },
  ],
  week: [
    {
      day: "Mon 4",
      text: "Answer Mara",
      tone: "now",
    },
    {
      day: "Tue 5",
      text: "",
      tone: "",
    },
    {
      day: "Wed 6",
      text: "Clover Studio closes",
      tone: "am",
    },
    {
      day: "Thu 7",
      text: "Interview, 14:00",
      tone: "call",
    },
    {
      day: "Fri 8",
      text: "Answer Beacon Maps",
      tone: "am",
    },
  ],
  approvals: [
    {
      title: "Note to Leo Park",
      why: "Juniper Pay, closes Saturday",
      label: "Read the note",
      action: {
        kind: "page",
        page: "write",
      },
    },
    {
      title: "Beacon Maps made an offer",
      why: "They wait until Friday",
      label: "See the offer",
      action: {
        kind: "page",
        page: "done",
      },
    },
    {
      title: "Add a portfolio link?",
      why: "6 of your 14 jobs ask for it",
      label: "Add the link",
      action: {
        kind: "page",
        page: "resume",
      },
    },
  ],
  items: [
    {
      index: 0,
      id: "quayside-tools",
      name: "Quayside Tools",
      role: "Product design intern",
      sub: "Product design intern",
      why: "Booking page work, same as your project",
      fit: "Fits all",
      skills: "3/3",
      missing: "Nothing",
      person: "Mara Lindqvist",
      closes: "12 Jan",
      daysLeft: 8,
      stage: "Answered",
    },
    {
      index: 1,
      id: "juniper-pay",
      name: "Juniper Pay",
      role: "Design intern, mobile",
      sub: "Design intern, mobile",
      why: "Asks for user tests, you ran two",
      fit: "Fits all",
      skills: "3/3",
      missing: "Nothing",
      person: "Leo Park",
      closes: "9 Jan",
      daysLeft: 5,
      stage: "Ready",
    },
    {
      index: 2,
      id: "saffron-health",
      name: "Saffron Health",
      role: "UX intern",
      sub: "UX intern",
      why: "Clinic software, remote",
      fit: "Fits all",
      skills: "4/4",
      missing: "Nothing",
      person: "Aisha Noor",
      closes: "20 Jan",
      daysLeft: 16,
      stage: "Interview",
    },
    {
      index: 3,
      id: "beacon-maps",
      name: "Beacon Maps",
      role: "Junior designer, summer",
      sub: "Junior designer, summer",
      why: "Small team, works in Figma",
      fit: "Fits all",
      skills: "3/3",
      missing: "Nothing",
      person: "Iris Holt",
      closes: "31 Jan",
      daysLeft: 27,
      stage: "Offer",
    },
    {
      index: 4,
      id: "clover-studio",
      name: "Clover Studio",
      role: "Brand and web intern",
      sub: "Brand and web intern",
      why: "In Lahore, part time",
      fit: "Fits most",
      skills: "2/3",
      missing: "Brand work",
      person: "Not listed",
      closes: "6 Jan",
      daysLeft: 2,
      stage: "Ready",
    },
    {
      index: 5,
      id: "marlow-energy",
      name: "Marlow Energy",
      role: "Product design intern",
      sub: "Product design intern",
      why: "Remote, open to students",
      fit: "Fits most",
      skills: "3/4",
      missing: "Portfolio link",
      person: "Ivy Chen",
      closes: "15 Jan",
      daysLeft: 11,
      stage: "Sent",
    },
    {
      index: 6,
      id: "atlas-freight",
      name: "Atlas Freight",
      role: "Design systems intern",
      sub: "Design systems intern",
      why: "Remote, Figma first",
      fit: "Fits most",
      skills: "2/3",
      missing: "Design system work",
      person: "Sam Doyle",
      closes: "28 Jan",
      daysLeft: 24,
      stage: "Sent",
    },
    {
      index: 7,
      id: "lantern-books",
      name: "Lantern Books",
      role: "App design intern",
      sub: "App design intern",
      why: "You read on their app already",
      fit: "Fits all",
      skills: "3/3",
      missing: "Nothing",
      person: "Noor Aziz",
      closes: "18 Jan",
      daysLeft: 14,
      stage: "Ready",
    },
    {
      index: 8,
      id: "willow-air",
      name: "Willow Air",
      role: "UX research intern",
      sub: "UX research intern",
      why: "Asks for user tests",
      fit: "Fits most",
      skills: "2/3",
      missing: "Survey work",
      person: "Kai Berger",
      closes: "14 Jan",
      daysLeft: 10,
      stage: "Sent",
    },
    {
      index: 9,
      id: "pinegrove-schools",
      name: "Pinegrove Schools",
      role: "Design intern",
      sub: "Design intern",
      why: "School project with real users",
      fit: "Fits most",
      skills: "3/4",
      missing: "Portfolio link",
      person: "Not listed",
      closes: "22 Jan",
      daysLeft: 18,
      stage: "Ready",
    },
    {
      index: 10,
      id: "copper-pharmacy",
      name: "Copper Pharmacy",
      role: "Web design intern",
      sub: "Web design intern",
      why: "Basic HTML is enough",
      fit: "Fits most",
      skills: "2/3",
      missing: "Portfolio link",
      person: "Rana Malik",
      closes: "25 Jan",
      daysLeft: 21,
      stage: "Sent",
    },
    {
      index: 11,
      id: "tidal-loop",
      name: "Tidal Loop",
      role: "Product intern",
      sub: "Product intern",
      why: "Climate, small team",
      fit: "Fits some",
      skills: "2/4",
      missing: "Data work",
      person: "Mei Tanaka",
      closes: "30 Jan",
      daysLeft: 26,
      stage: "New",
    },
    {
      index: 12,
      id: "oakline-homes",
      name: "Oakline Homes",
      role: "Design intern, summer",
      sub: "Design intern, summer",
      why: "In Lahore, paid",
      fit: "Fits most",
      skills: "3/4",
      missing: "Motion design",
      person: "Not listed",
      closes: "24 Jan",
      daysLeft: 20,
      stage: "New",
    },
    {
      index: 13,
      id: "harbor-health",
      name: "Harbor Health",
      role: "UX intern",
      sub: "UX intern",
      why: "Booking for patients",
      fit: "Fits all",
      skills: "4/4",
      missing: "Nothing",
      person: "Dana West",
      closes: "19 Jan",
      daysLeft: 15,
      stage: "New",
    },
  ],
  checks: [],
  views: [
    {
      name: "Send these",
      count: 4,
    },
    {
      name: "Waiting for them",
      count: 4,
    },
    {
      name: "Talking",
      count: 3,
    },
    {
      name: "All",
      count: 14,
    },
  ],
  detail: {
    line: "A phone app for sending money. 60 people, remote.",
    why: "They want somebody who can run tests with real people. You did it twice, with 12 patients.",
    facts: [
      {
        label: "Work",
        value: "Remote, 3 months",
        source: "Job post",
      },
      {
        label: "Starts",
        value: "1 June",
        source: "Job post",
      },
      {
        label: "Pay",
        value: "Paid, amount not listed",
        source: "Job post",
      },
      {
        label: "Closes",
        value: "Saturday 9 January",
        source: "Job post",
      },
    ],
    quotes: [
      {
        id: "J1",
        text: "You will run user tests with five customers each month.",
        source: "Job post, 16 Dec",
      },
      {
        id: "J2",
        text: "Tell us about one thing you changed after a test.",
        source: "Job post, 16 Dec",
      },
    ],
    people: [
      {
        name: "Leo Park",
        role: "Design Manager",
        state: "Verified",
      },
      {
        name: "Tara Singh",
        role: "Product designer",
        state: "LinkedIn",
      },
    ],
    activity: [
      {
        time: "Today 08:10",
        text: "Resume and note are ready",
      },
      {
        time: "3 Jan",
        text: "You kept this job",
      },
      {
        time: "2 Jan",
        text: "We found the job post",
      },
    ],
  },
  draft: {
    to: "Leo Park",
    role: "Design Manager, Juniper Pay",
    email: "leo@juniper.example",
    emailState: "Verified",
    emailNote: "A mail check says this address works",
    subject: "Mobile design intern, one test I ran",
    greeting: "Hi Leo,",
    groups: [
      {
        title: "What the job asks",
        proofs: [
          {
            id: "J1",
            title: "The work",
            quote: "You will run user tests with five customers each month.",
            source: "Job post, 16 Dec",
          },
          {
            id: "J2",
            title: "What to send",
            quote: "Tell us about one thing you changed after a test.",
            source: "Job post, 16 Dec",
          },
        ],
      },
      {
        title: "What you have done",
        proofs: [
          {
            id: "Y1",
            title: "Your proof",
            quote: "Two rounds of tests with 12 patients.",
            source: "Your resume, page 1",
          },
        ],
      },
    ],
    body: [
      {
        text: "Your intern will run user tests with five customers each month.",
        proofId: "J1",
      },
      {
        text: "I ran two rounds with 12 patients for a clinic booking app.",
        proofId: "Y1",
      },
      {
        text: "You ask for one thing I changed after a test: older patients missed the date button, so we made it the whole row.",
        proofId: "J2",
      },
      {
        text: "Could I show you the before and after?",
        proofId: "",
      },
    ],
    short: [
      {
        text: "You ask for one thing I changed after a test.",
        proofId: "J2",
      },
      {
        text: "With 12 patients I learnt that older people missed the date button, so we made it the whole row.",
        proofId: "Y1",
      },
      {
        text: "Could I show you?",
        proofId: "",
      },
    ],
    leftOut: {
      text: "The post also likes fintech experience.",
      reason: "Left out. Your resume does not show it, so we do not claim it.",
    },
  },
  board: [
    {
      id: "ready-to-send",
      name: "Ready to send",
      sub: "Resume and note are done",
      cards: [
        {
          id: "clover-studio",
          name: "Clover Studio",
          sub: "Brand and web intern",
          label: "Read the note",
          action: {
            kind: "page",
            page: "write",
          },
          when: "2 days left",
          tone: "am",
        },
        {
          id: "juniper-pay",
          name: "Juniper Pay",
          sub: "Design intern, mobile",
          label: "Read the note",
          action: {
            kind: "page",
            page: "write",
          },
          when: "5 days left",
          tone: "",
        },
        {
          id: "lantern-books",
          name: "Lantern Books",
          sub: "App design intern",
          label: "Read the note",
          action: {
            kind: "page",
            page: "write",
          },
          when: "14 days left",
          tone: "",
        },
        {
          id: "pinegrove-schools",
          name: "Pinegrove Schools",
          sub: "Design intern",
          label: "Read the note",
          action: {
            kind: "page",
            page: "write",
          },
          when: "18 days left",
          tone: "",
        },
      ],
      more: 0,
    },
    {
      id: "sent",
      name: "Sent",
      sub: "We remind them after 7 days",
      cards: [
        {
          id: "marlow-energy",
          name: "Marlow Energy",
          sub: "Reminder is written",
          label: "Read the reminder",
          action: {
            kind: "page",
            page: "write",
          },
          when: "7 days",
          tone: "am",
        },
        {
          id: "willow-air",
          name: "Willow Air",
          sub: "UX research intern",
          label: "",
          action: {
            kind: "none",
          },
          when: "5 days",
          tone: "",
        },
        {
          id: "atlas-freight",
          name: "Atlas Freight",
          sub: "Design systems intern",
          label: "",
          action: {
            kind: "none",
          },
          when: "4 days",
          tone: "",
        },
        {
          id: "copper-pharmacy",
          name: "Copper Pharmacy",
          sub: "Web design intern",
          label: "",
          action: {
            kind: "none",
          },
          when: "2 days",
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
          id: "quayside-tools",
          name: "Quayside Tools",
          sub: "Wants 30 minutes",
          label: "Pick a time",
          action: {
            kind: "page",
            page: "reply",
          },
          when: "Today",
          tone: "bl",
        },
      ],
      more: 0,
    },
    {
      id: "interview",
      name: "Interview",
      sub: "We prepare you",
      cards: [
        {
          id: "saffron-health",
          name: "Saffron Health",
          sub: "Thu 7 Jan, 14:00",
          label: "Prepare the interview",
          action: {
            kind: "page",
            page: "prep",
          },
          when: "In 3 days",
          tone: "bl",
        },
      ],
      more: 0,
    },
    {
      id: "offer",
      name: "Offer",
      sub: "They want you",
      cards: [
        {
          id: "beacon-maps",
          name: "Beacon Maps",
          sub: "Junior designer, summer",
          label: "See the offer",
          action: {
            kind: "page",
            page: "done",
          },
          when: "By Friday",
          tone: "gr",
        },
      ],
      more: 0,
    },
  ],
  boardNote: "2 said no. One wanted a third year student, one closed the job.",
  thread: {
    who: "Mara Lindqvist",
    role: "Design Lead, Quayside Tools",
    about: "Product design internship, one project",
    messages: [
      {
        from: "You",
        time: "29 Dec, 10:00",
        text: "Your post says the intern will redesign the booking page with one engineer. Last spring I redesigned a clinic booking app in a team of three. You ask for one project, so I am sending only that one.",
      },
      {
        from: "Mara Lindqvist",
        time: "Today, 07:40",
        text: "I like that you sent one project and not ten. Do you have 30 minutes this week? Bring the part that did not work.",
      },
    ],
    wants: [
      {
        ask: "30 minutes this week",
        answer: "You are free at three times",
      },
      {
        ask: "The part that did not work",
        answer: "Your first date picker. It is in your project notes",
      },
    ],
    reply: [
      {
        text: "Thank you, Mara. Thursday at 11:00 works for me, or Friday at 10:00.",
        proofId: "C1",
      },
      {
        text: "I will bring the first date picker. Half of the patients could not find it, and it shows how the final one came to be.",
        proofId: "Y1",
      },
    ],
    proofs: [
      {
        id: "C1",
        title: "Your calendar",
        quote: "Free Thu 11:00, Fri 10:00, Fri 16:00",
      },
      {
        id: "Y1",
        title: "Your project notes",
        quote: "First date picker: 6 of 12 patients missed it",
      },
    ],
  },
  prep: {
    who: "Aisha Noor",
    role: "Head of Design, Saffron Health",
    when: "Thursday 7 January, 14:00",
    length: "45 minutes",
    goal: "Show that you learn from tests with real people",
    say: [
      {
        title: "Start with the clinic booking app",
        why: "Saffron builds the same kind of tool",
        proofId: "S1",
      },
      {
        title: "Say what the first test got wrong",
        why: "Aisha wrote about failed tests in May",
        proofId: "S2",
      },
      {
        title: "Ask how interns meet patients",
        why: "Their post promises it",
        proofId: "S3",
      },
    ],
    questions: [
      {
        ask: "What was your part in the team?",
        answer: "You drew the screens and ran both tests",
        source: "Resume, page 1",
      },
      {
        ask: "What would you do differently?",
        answer: "Test the date picker on paper first",
        source: "Your project notes",
      },
      {
        ask: "When can you start?",
        answer: "1 June",
        source: "Resume, page 2",
      },
      {
        ask: "Which tools do you use?",
        answer: "Figma, and paper for first tests",
        source: "Resume, page 1",
      },
    ],
    todo: [
      {
        text: "Have the before and after ready",
        done: true,
      },
      {
        text: "Try their booking page once",
        done: false,
      },
      {
        text: "Charge your laptop",
        done: false,
      },
    ],
    about: "Aisha leads a team of five. Two of them started as interns.",
  },
  done: {
    title: "Beacon Maps made you an offer",
    text: "Junior designer, summer. Answer by Friday 8 January.",
    who: "Iris Holt",
    steps: [
      {
        when: "24 Dec",
        title: "Found",
        detail: "Small team, Figma",
      },
      {
        when: "25 Dec",
        title: "Note sent",
        detail: "You approved it",
      },
      {
        when: "28 Dec",
        title: "Answered",
        detail: "Asked for a project",
      },
      {
        when: "31 Dec",
        title: "Interview",
        detail: "40 minutes",
      },
      {
        when: "3 Jan",
        title: "Offer",
        detail: "3 months, paid",
      },
    ],
    quote: {
      text: "Your test notes were better than most portfolios.",
      from: "Iris, in the offer",
    },
    next: [
      {
        title: "Say yes to Beacon Maps",
        detail: "Written, three lines",
        label: "Read my yes",
        action: {
          kind: "page",
          page: "write",
        },
        icon: "check",
      },
      {
        title: "Ask one question first",
        detail: "What will I work on?",
        label: "Read the question",
        action: {
          kind: "page",
          page: "write",
        },
        icon: "chat",
      },
      {
        title: "Ask for a week more",
        detail: "Saffron talks to you on Thursday",
        label: "Read the request",
        action: {
          kind: "page",
          page: "write",
        },
        icon: "clock",
      },
    ],
    side: {
      title: "Still open",
      points: [
        {
          title: "Saffron Health",
          detail: "Interview on Thursday",
        },
        {
          title: "Quayside Tools",
          detail: "Wants to talk this week",
        },
      ],
    },
  },
  report: {
    title: "3 of 7 companies answered",
    trend: {
      title: "Notes and answers each week",
      unit: "Notes",
      points: [
        {
          label: "14 Dec",
          first: 0,
          second: 0,
        },
        {
          label: "21 Dec",
          first: 3,
          second: 1,
        },
        {
          label: "28 Dec",
          first: 4,
          second: 2,
        },
      ],
      firstName: "Sent",
      secondName: "Answered",
    },
    reasons: {
      title: "Which start gets answers",
      bars: [
        {
          name: "One project, one result",
          label: "2 of 3",
          share: 0.66,
        },
        {
          name: "A line from their job post",
          label: "1 of 2",
          share: 0.5,
        },
        {
          name: "Your degree first",
          label: "0 of 2",
          share: 0.02,
        },
      ],
    },
    speed: {
      title: "How long they take to answer",
      bars: [
        {
          name: "Beacon Maps",
          value: 3,
        },
        {
          name: "Quayside Tools",
          value: 6,
        },
        {
          name: "Saffron Health",
          value: 4,
        },
      ],
      unit: "days",
    },
    leftOut: {
      title: "Left out this month, and why",
      bars: [
        {
          name: "Asks for two years of work",
          count: 29,
        },
        {
          name: "Not remote, not Lahore",
          count: 12,
        },
        {
          name: "Not open to students",
          count: 6,
        },
        {
          name: "Already closed",
          count: 3,
        },
      ],
    },
  },
  rules: {
    title: "Which jobs we pick",
    sliders: [
      {
        name: "Remote or in Lahore",
        value: 5,
      },
      {
        name: "Paid",
        value: 4,
      },
      {
        name: "Real product work",
        value: 5,
      },
      {
        name: "A small team",
        value: 2,
      },
      {
        name: "Closes soon",
        value: 3,
      },
    ],
    never: ["Unpaid work", "Night shifts"],
    preview: [
      "UX intern, Saffron Health",
      "Design intern, Juniper Pay",
      "App design intern, Lantern Books",
      "UX intern, Harbor Health",
      "Design intern, Oakline Homes",
    ],
  },
  knows: [
    {
      title: "You told us",
      facts: [
        {
          text: "Remote or Lahore",
          from: "On 24 Dec",
        },
        {
          text: "You can start in June",
          from: "On 24 Dec",
        },
        {
          text: "No unpaid work",
          from: "On 26 Dec",
        },
      ],
    },
    {
      title: "We read it",
      facts: [
        {
          text: "Clinic booking app, team of three",
          from: "Resume, page 1",
        },
        {
          text: "Two rounds of user tests",
          from: "Resume, page 1",
        },
        {
          text: "Figma and basic HTML",
          from: "Resume, page 2",
        },
      ],
    },
    {
      title: "Our guess",
      facts: [
        {
          text: "You like health and travel",
          from: "4 of the 5 jobs you kept",
        },
        {
          text: "You write short notes",
          from: "You cut 4 of 5 drafts",
        },
        {
          text: "You prefer small teams",
          from: "You skipped 3 large ones",
        },
      ],
    },
  ],
  answer: {
    question: "What should I learn before June?",
    steps: ["Read your 14 jobs", "Compared them with your resume"],
    html: "Two things come up most and are not in your resume: a <b>portfolio link</b> and <b>design system</b> work. The link takes an evening. You already have the project.",
    chart: {
      title: "Asked for in your 14 jobs",
      bars: [
        {
          name: "Figma",
          value: 14,
          total: 14,
        },
        {
          name: "User tests",
          value: 11,
          total: 14,
        },
        {
          name: "Portfolio link",
          value: 6,
          total: 14,
        },
        {
          name: "Design system work",
          value: 5,
          total: 14,
        },
      ],
    },
    cards: [
      {
        name: "Add a portfolio link",
        why: "One page with your clinic project",
      },
      {
        name: "Redraw ten buttons as one set",
        why: "A small design system to show",
      },
    ],
    action: "Plan this for me",
    followUps: [
      "Which jobs need a portfolio?",
      "Help me write the page",
      "Is motion design worth it?",
    ],
  },
  spoken: [
    "Which jobs close this week?",
    "Two. Clover Studio on Wednesday and Juniper Pay on Saturday. Both notes are written. Shall I open Clover first?",
    "Clover Studio",
    "Read the note",
  ],
  tasks: [
    {
      id: "pick-a-time-with-mara",
      title: "Pick a time with Mara",
      about: "Quayside Tools",
      due: "Today",
      label: "Pick a time",
      action: {
        kind: "page",
        page: "reply",
      },
      now: true,
    },
    {
      id: "read-the-note-to-clover-studio",
      title: "Read the note to Clover Studio",
      about: "Closes Wednesday",
      due: "Today",
      label: "Read the note",
      action: {
        kind: "page",
        page: "write",
      },
      now: true,
    },
    {
      id: "add-a-portfolio-link",
      title: "Add a portfolio link",
      about: "6 jobs ask for it",
      due: "Today",
      label: "Add the link",
      action: {
        kind: "page",
        page: "resume",
      },
      now: true,
    },
    {
      id: "prepare-the-interview",
      title: "Prepare the interview",
      about: "Saffron Health",
      due: "Wednesday",
      label: "Prepare the interview",
      action: {
        kind: "page",
        page: "prep",
      },
      now: false,
    },
    {
      id: "answer-the-offer",
      title: "Answer the offer",
      about: "Beacon Maps",
      due: "Friday",
      label: "See the offer",
      action: {
        kind: "page",
        page: "done",
      },
      now: false,
    },
    {
      id: "read-the-reminder-to-ivy",
      title: "Read the reminder to Ivy",
      about: "Marlow Energy",
      due: "Friday",
      label: "Read the reminder",
      action: {
        kind: "page",
        page: "write",
      },
      now: false,
    },
  ],
  notifications: [
    {
      id: "mara-lindqvist-wants-to-talk",
      title: "Mara Lindqvist wants to talk",
      text: "30 minutes this week",
      time: "07:40",
      icon: "chat",
      label: "Pick a time",
      action: {
        kind: "page",
        page: "reply",
      },
      fresh: true,
    },
    {
      id: "clover-studio-closes-on-wednesday",
      title: "Clover Studio closes on Wednesday",
      text: "Your note and resume are ready",
      time: "07:30",
      icon: "clock",
      label: "Read the note",
      action: {
        kind: "page",
        page: "write",
      },
      fresh: true,
    },
    {
      id: "beacon-maps-made-an-offer",
      title: "Beacon Maps made an offer",
      text: "They wait until Friday",
      time: "Yesterday",
      icon: "star",
      label: "See the offer",
      action: {
        kind: "page",
        page: "done",
      },
      fresh: true,
    },
    {
      id: "harbor-health-opened-an-internship",
      title: "Harbor Health opened an internship",
      text: "You meet all four things they ask",
      time: "Yesterday",
      icon: "case",
      label: "See the job",
      action: {
        kind: "page",
        page: "list",
      },
      fresh: false,
    },
    {
      id: "one-job-closed-early",
      title: "One job closed early",
      text: "Fairline Cover found somebody",
      time: "Fri",
      icon: "x",
      label: "See other jobs",
      action: {
        kind: "page",
        page: "list",
      },
      fresh: false,
    },
  ],
  history: [
    {
      id: "read-5-new-job-posts",
      time: "08:10",
      title: "Read 5 new job posts",
      detail: "1 fits, 4 left out",
      by: "Finder",
      action: {
        kind: "none",
      },
    },
    {
      id: "moved-your-user-tests-to-the-top",
      time: "08:04",
      title: "Moved your user tests to the top",
      detail: "Resume for Juniper Pay",
      by: "Resume helper",
      action: {
        kind: "undo",
      },
    },
    {
      id: "mara-lindqvist-answered",
      time: "07:40",
      title: "Mara Lindqvist answered",
      detail: "We found three free times",
      by: "Calendar helper",
      action: {
        kind: "page",
        page: "reply",
      },
    },
    {
      id: "you-approved-the-note-to-rana-malik",
      time: "Yesterday 20:15",
      title: "You approved the note to Rana Malik",
      detail: "Sent at 20:16",
      by: "You",
      action: {
        kind: "none",
      },
    },
    {
      id: "you-said-no-to-unpaid-work",
      time: "Yesterday 19:50",
      title: "You said no to unpaid work",
      detail: "3 jobs left your list",
      by: "You",
      action: {
        kind: "undo",
      },
    },
    {
      id: "beacon-maps-made-an-offer",
      time: "3 Jan",
      title: "Beacon Maps made an offer",
      detail: "Moved to Offer",
      by: "Inbox watcher",
      action: {
        kind: "page",
        page: "done",
      },
    },
    {
      id: "read-8-new-job-posts",
      time: "2 Jan",
      title: "Read 8 new job posts",
      detail: "3 fit, 5 left out",
      by: "Finder",
      action: {
        kind: "none",
      },
    },
    {
      id: "interview-with-beacon-maps",
      time: "31 Dec",
      title: "Interview with Beacon Maps",
      detail: "You saved 6 notes",
      by: "You",
      action: {
        kind: "none",
      },
    },
  ],
  live: {
    title: "Looking for new jobs",
    helpers: [
      {
        name: "Finder",
        does: "Finds job posts",
        spans: [
          {
            start: 0,
            length: 34,
          },
          {
            start: 38,
            length: 18,
          },
        ],
        now: "Reading a post from Bluebird Hotels",
      },
      {
        name: "Matcher",
        does: "Compares with your resume",
        spans: [
          {
            start: 10,
            length: 40,
          },
        ],
        now: "2 of 3 needs shown",
      },
      {
        name: "People finder",
        does: "Finds who is hiring",
        spans: [
          {
            start: 32,
            length: 16,
          },
        ],
        now: "Waits for the matcher",
      },
      {
        name: "Resume helper",
        does: "Moves your best proof up",
        spans: [
          {
            start: 46,
            length: 8,
          },
        ],
        now: "Resume for Juniper Pay",
      },
      {
        name: "Writer",
        does: "Writes your note",
        spans: [],
        now: "Starts when a job fits",
      },
    ],
    page: {
      source: "bluebird.example, jobs",
      before: "The intern will",
      mark: "run short tests with hotel guests",
      after: "and redraw the check in page.",
    },
    found: [
      {
        name: "Design intern, Bluebird Hotels",
        why: "User tests with guests",
        fit: "Fits all",
        index: 2,
      },
      {
        name: "UX intern, Cedar Mobile",
        why: "Remote, asks for Figma",
        fit: "Fits most",
        index: 1,
      },
      {
        name: "Product intern, Maple Street Bank",
        why: "",
        fit: "",
        index: 0,
      },
    ],
  },
};

export const states: SetupStates = {
  noSite: {
    title: "No resume? Two answers are enough",
    first: "What work do you want?",
    firstValue: "Product design internship, remote or Lahore",
    firstFrom: "From what you typed",
    second: "What have you done that shows it?",
    secondHint: "For example: redesigned a clinic app for a class",
    choices: ["A school project", "A past job", "Volunteer work", "Nothing yet"],
    other: "I have a resume",
  },
  blocked: {
    title: "We cannot read your LinkedIn link",
    text: "LinkedIn does not let us open profiles. Two short answers work just as well, or save your profile as a PDF and add it.",
    log: "LinkedIn does not let us open profiles",
    button: "Add a PDF instead",
  },
  fix: {
    index: 1,
    value: "Lahore only",
    source: "You told us",
  },
  nothing: {
    title: "No open internship in Lahore fits yet",
    text: "We read 64 job posts. Most ask for two years of work.",
    changes: [
      {
        name: "Add remote jobs",
        adds: "Adds 6 jobs",
      },
      {
        name: "Add Islamabad and Karachi",
        adds: "Adds 4 jobs",
      },
      {
        name: "Include part time",
        adds: "Adds 2 jobs",
      },
    ],
  },
  few: {
    title: "Only 2 jobs fit exactly",
    text: "You asked for Lahore only. Adding remote jobs would add 5.",
    button: "Add remote jobs",
  },
  sourceDown: {
    title: "One job board did not answer",
    text: "We read company career pages instead, and look again in an hour. You do not need to do anything.",
  },
  failed: "Finding who is hiring failed on our side. The jobs below are safe.",
  sources: [
    {
      name: "The job post",
      when: "16 Dec",
    },
    {
      name: "Their careers page",
      when: "Read today",
    },
    {
      name: "Their team page",
      when: "Read today",
    },
  ],
  near: [
    {
      name: "Design systems intern, Atlas Freight",
      why: "Remote, not in Lahore",
    },
    {
      name: "Brand and web intern, Clover Studio",
      why: "In Lahore, but part time",
    },
    {
      name: "UX intern, Saffron Health",
      why: "Remote, not in Lahore",
    },
  ],
};

export const extras: Extras = {
  next: [
    {
      when: "Tomorrow, 09:00",
      title: "Clover Studio closes in one day",
      detail: "Your note is ready",
      label: "Read the note",
      action: {
        kind: "page",
        page: "write",
      },
    },
    {
      when: "Thursday, 13:30",
      title: "Your interview starts soon",
      detail: "With your three stories",
      label: "See the stories",
      action: {
        kind: "page",
        page: "prep",
      },
    },
    {
      when: "Friday, 09:00",
      title: "Beacon Maps waits for your answer",
      detail: "They asked for it by Friday",
      label: "See the offer",
      action: {
        kind: "page",
        page: "done",
      },
    },
  ],
  reportIdeas: [
    {
      icon: "file",
      title: "Put the booking app first",
      why: "Both interviews came from that project",
      label: "Move it up",
      action: {
        kind: "page",
        page: "resume",
      },
    },
    {
      icon: "clock",
      title: "Send in the first five days",
      why: "Early notes got 3 of 3 answers",
      label: "See jobs from this week",
      action: {
        kind: "page",
        page: "list",
      },
    },
    {
      icon: "link",
      title: "Add a portfolio link",
      why: "6 of your 14 jobs ask for one",
      label: "Add the link",
      action: {
        kind: "page",
        page: "asks",
      },
    },
  ],
  closeCalls: [
    {
      name: "Design intern, Fern Studio",
      why: "Wants a third year student",
      button: "Keep it out",
    },
    {
      name: "UX intern, Harbor Lane",
      why: "Asks for data work",
      button: "Let it in",
    },
    {
      name: "Night support, Pixel Yard",
      why: "You leave out night shifts",
      button: "Keep it out",
    },
  ],
  beforeAfter: [
    {
      before: "I am a passionate and driven designer",
      after: "I made a booking page for a clinic, with two rounds of tests",
      note: "You changed this 3 times",
    },
    {
      before: "Please find my resume attached",
      after: "One project, one page, two minutes to read",
      note: "You cut it every time",
    },
  ],
  questions: [
    {
      ask: "Can you move for a job?",
      why: "4 jobs ask for it",
      choices: ["Yes, inside Pakistan", "No"],
    },
    {
      ask: "What pay is too low?",
      why: "We leave out jobs under it",
      choices: ["Tell us the number", "Show me all"],
    },
    {
      ask: "Do you have a portfolio link?",
      why: "6 jobs ask for one",
      choices: ["Add the link", "Not yet"],
    },
  ],
  connections: [
    {
      icon: "link",
      name: "LinkedIn",
      why: "3 jobs only take applications there",
    },
    {
      icon: "grid",
      name: "Google Sheets",
      why: "Your 14 jobs with closing dates, always fresh",
    },
    {
      icon: "file",
      name: "Notion",
      why: "Your interview notes next to your study notes",
    },
  ],
  talk: ["Do all three by voice", "I read each note aloud. You say send, change or skip."],
};
