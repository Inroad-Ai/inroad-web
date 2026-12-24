import type { Extras, PipelineData, PipelineInfo, SetupStates } from "../types";

export const info: PipelineInfo = {
  key: "meet",
  name: "Meet people",
  icon: "ppl",
  oneLine: "Say who you want to know and why. Get people worth meeting, and a first message.",
  placeholder: "Say who you want to meet and why",
  example: "I am a data engineer. I want to meet founders working on climate.",
  go: "Find people for me",
  person: "Nadia Aslam",
  firstName: "Nadia",
  thing: "you",
  unit: "people",
  unitOne: "person",
  title: "Finding climate founders for Nadia",
  doneTitle: "6 founders worth meeting",
  draftWord: "message",
  facts: [
    {
      label: "Who",
      value: "Founders working on climate",
      source: "You told us",
      at: 0.4,
    },
    {
      label: "You are",
      value: "A data engineer",
      source: "You told us",
      at: 0.8,
    },
    {
      label: "Why",
      value: "To learn from them",
      source: "Our guess. Change it if it is wrong",
      at: 1.5,
    },
    {
      label: "Where",
      value: "Anywhere",
      source: "You did not say, so we look everywhere",
      at: 2,
    },
    {
      label: "Good fit if",
      value: "They work with data and answer strangers",
      source: "Our guess. Change it if it is wrong",
      at: 2.8,
    },
  ],
  logs: [
    {
      at: 0,
      text: "Working out who you mean",
      detail: "Founders of companies that cut or measure emissions",
    },
    {
      at: 1.6,
      text: "Reading talks and posts from this year",
      detail: "23 founders spoke about their data",
    },
    {
      at: 4.2,
      text: "Looking for something you share",
      detail: "6 have a problem you know well",
    },
    {
      at: 7,
      text: "Checking how each one likes to be reached",
      detail: "4 say they are happy to hear from people",
    },
    {
      at: 9.4,
      text: "Writing your first message",
      detail: "Uses 2 things they said and 1 about you",
    },
  ],
  columns: ["Person", "What they do", "Why you two", "Open to talk", "How to reach"],
  rows: [
    [
      "Ines Calder",
      "Founder, Saltmarsh Carbon",
      "Cleans sensor data by hand",
      "Says so",
      "Contact form",
    ],
    [
      "Daniel Osei",
      "Founder, Brightgrid",
      "Built the same data pipeline as you",
      "Says so",
      "Email",
    ],
    ["Mei Tanaka", "Co-founder, Tidal Loop", "Hiring their first data person", "Says so", "Email"],
    ["Rafael Lima", "Founder, Canopy Count", "Shares forest data openly", "Says so", "Email"],
    ["Hana Yousaf", "Founder, Coolroof", "Also from Karachi", "Not known", "LinkedIn"],
    ["Jonas Weber", "Founder, Heatmap Labs", "Writes about data quality", "Not known", "LinkedIn"],
  ],
  draft: {
    to: "Ines Calder",
    role: "Founder, Saltmarsh Carbon",
    email: "",
    emailState: "No public email",
    emailNote: "Use the contact form on saltmarsh.example",
    subject: "A question about your sensor data",
    greeting: "Hi Ines,",
    groups: [
      {
        title: "What Ines said",
        proofs: [
          {
            id: "P1",
            title: "A problem you know",
            quote: "We spend two days a week cleaning sensor data.",
            source: "Their talk, 14 Nov",
          },
          {
            id: "P2",
            title: "Open to talk",
            quote: "Happy to hear from data people who care about soil.",
            source: "Their website",
          },
        ],
      },
      {
        title: "About you",
        proofs: [
          {
            id: "Y1",
            title: "What you share",
            quote: "Data engineer. Five years with sensor data.",
            source: "You told us",
          },
        ],
      },
    ],
    body: [
      {
        text: "In your November talk you said your team spends two days a week cleaning sensor data.",
        proofId: "P1",
      },
      {
        text: "I am a data engineer and have worked on that problem for five years.",
        proofId: "Y1",
      },
      {
        text: "Your site says you are happy to hear from data people.",
        proofId: "P2",
      },
      {
        text: "Could I ask you three questions about how you started?",
        proofId: "",
      },
    ],
    short: [
      {
        text: "You said your team spends two days a week cleaning sensor data.",
        proofId: "P1",
      },
      {
        text: "I have worked on that for five years.",
        proofId: "Y1",
      },
      {
        text: "Could I ask you three questions?",
        proofId: "",
      },
    ],
    leftOut: {
      text: "Ines raised money in October.",
      reason: "Left out. You want to learn, not to sell, so it does not help.",
    },
  },
  firstMenu: [
    {
      name: "People",
      icon: "ppl",
      count: 6,
    },
    {
      name: "Conversations",
      icon: "cols",
    },
    {
      name: "Your introduction",
      icon: "user",
    },
  ],
  firstApprovals: [
    {
      title: "Message to Ines Calder",
      why: "You both clean sensor data",
      label: "Read the message",
    },
    {
      title: "Message to Daniel Osei",
      why: "You built the same pipeline",
      label: "Read the message",
    },
    {
      title: "Is your reason right?",
      why: "We guessed that you want to learn",
      label: "Decide",
    },
  ],
};

export const data: PipelineData = {
  pageNames: {
    list: "People",
    write: "Messages",
    board: "Conversations",
  },
  verbs: {
    check: "Check for new people",
    more: "Find more people",
    add: "Add someone I know",
    download: "Download this list",
    updated: "Read again today at 08:10. We look again tomorrow at 08:00",
  },
  river: [
    {
      name: "Read",
      count: 118,
      tip: "Founders whose talks and posts we read",
    },
    {
      name: "Worth meeting",
      count: 12,
      tip: "You share a problem or a place",
    },
    {
      name: "Written",
      count: 10,
      tip: "A message is ready or sent",
    },
    {
      name: "Sent",
      count: 7,
      tip: "You pressed send",
    },
    {
      name: "Answered",
      count: 4,
      tip: "They wrote back",
    },
    {
      name: "Met",
      count: 2,
      tip: "You talked",
    },
  ],
  goal: {
    name: "Meet five climate founders",
    done: 2,
    total: 5,
  },
  greeting: "Daniel said yes, and you owe Hana a link",
  hero: {
    tag: "Daniel Osei answered at 06:55",
    title: "Daniel is happy to talk on Wednesday",
    quote:
      "Yes, gladly. We rebuilt that pipeline twice, so I have opinions. Wednesday 17:00 or Friday 10:00?",
    who: "Founder, Brightgrid",
    note: "You are free on Friday at 10:00.",
    button: "Answer Daniel",
    person: "Daniel Osei",
  },
  working: [
    {
      title: "Listening to 3 new talks",
      detail: "1 of 3 done",
      icon: "mic",
    },
    {
      title: "Looking for people you both know",
      detail: "Tidal Loop",
      icon: "ppl",
    },
  ],
  week: [
    {
      day: "Mon 4",
      text: "Answer Daniel",
      tone: "now",
    },
    {
      day: "Tue 5",
      text: "Send Hana the link",
      tone: "am",
    },
    {
      day: "Wed 6",
      text: "Call with Rafael, 11:00",
      tone: "call",
    },
    {
      day: "Thu 7",
      text: "",
      tone: "",
    },
    {
      day: "Fri 8",
      text: "Daniel, 10:00?",
      tone: "",
    },
  ],
  approvals: [
    {
      title: "Message to Mei Tanaka",
      why: "They hire their first data person",
      label: "Read the message",
      action: {
        kind: "page",
        page: "write",
      },
    },
    {
      title: "Send Hana the pipeline notes",
      why: "You promised it on 30 December",
      label: "Send the link",
      action: {
        kind: "page",
        page: "done",
      },
    },
    {
      title: "Is your reason still right?",
      why: "You now ask about hiring more than learning",
      label: "Decide",
      action: {
        kind: "page",
        page: "intro",
      },
    },
  ],
  items: [
    {
      index: 0,
      id: "daniel-osei",
      name: "Daniel Osei",
      sub: "Founder, Brightgrid",
      why: "Built the same data pipeline as you",
      fit: "Same problem",
      sure: "Says so",
      way: "Email",
      stage: "Answered",
      newest: "Today",
    },
    {
      index: 1,
      id: "mei-tanaka",
      name: "Mei Tanaka",
      sub: "Co-founder, Tidal Loop",
      why: "Hiring their first data person",
      fit: "You can help",
      sure: "Says so",
      way: "Email",
      stage: "Written",
      newest: "Today",
    },
    {
      index: 2,
      id: "rafael-lima",
      name: "Rafael Lima",
      sub: "Founder, Canopy Count",
      why: "Shares forest data openly",
      fit: "Same problem",
      sure: "Says so",
      way: "Email",
      stage: "Call booked",
      newest: "2 Jan",
    },
    {
      index: 3,
      id: "ines-calder",
      name: "Ines Calder",
      sub: "Founder, Saltmarsh Carbon",
      why: "Cleans sensor data by hand",
      fit: "Same problem",
      sure: "Says so",
      way: "Contact form",
      stage: "Sent",
      newest: "29 Dec",
    },
    {
      index: 4,
      id: "hana-yousaf",
      name: "Hana Yousaf",
      sub: "Founder, Coolroof",
      why: "Also from Karachi",
      fit: "Same city",
      sure: "Not known",
      way: "LinkedIn",
      stage: "Met",
      newest: "30 Dec",
    },
    {
      index: 5,
      id: "jonas-weber",
      name: "Jonas Weber",
      sub: "Founder, Heatmap Labs",
      why: "Writes about data quality",
      fit: "Same topic",
      sure: "Not known",
      way: "Email",
      stage: "Met",
      newest: "28 Dec",
    },
    {
      index: 6,
      id: "leila-farouk",
      name: "Leila Farouk",
      sub: "Founder, Dune Water",
      why: "Spoke at the event you joined",
      fit: "Same event",
      sure: "Says so",
      way: "Email",
      stage: "Sent",
      newest: "30 Dec",
    },
    {
      index: 7,
      id: "peter-novak",
      name: "Peter Novak",
      sub: "Co-founder, Gridwise",
      why: "Used to be a data engineer",
      fit: "Same job",
      sure: "Not known",
      way: "LinkedIn",
      stage: "Sent",
      newest: "31 Dec",
    },
    {
      index: 8,
      id: "amara-obi",
      name: "Amara Obi",
      sub: "Founder, Clean Cook",
      why: "Looks for sensor advice",
      fit: "You can help",
      sure: "Says so",
      way: "Contact form",
      stage: "Written",
      newest: "3 Jan",
    },
    {
      index: 9,
      id: "sofia-marin",
      name: "Sofia Marin",
      sub: "Founder, Rootwork",
      why: "Went to your university",
      fit: "Same school",
      sure: "Not known",
      way: "LinkedIn",
      stage: "Written",
      newest: "3 Jan",
    },
    {
      index: 10,
      id: "yusuf-demir",
      name: "Yusuf Demir",
      sub: "Founder, Windward",
      why: "Works with weather data",
      fit: "Same topic",
      sure: "Says so",
      way: "Email",
      stage: "New",
      newest: "Today",
    },
    {
      index: 11,
      id: "grace-lin",
      name: "Grace Lin",
      sub: "Founder, Loop Battery",
      why: "Asks for data people in a post",
      fit: "You can help",
      sure: "Says so",
      way: "Email",
      stage: "New",
      newest: "Today",
    },
  ],
  checks: [],
  views: [
    {
      name: "Write to these",
      count: 3,
    },
    {
      name: "Waiting for them",
      count: 3,
    },
    {
      name: "Talking",
      count: 2,
    },
    {
      name: "All",
      count: 12,
    },
  ],
  detail: {
    line: "Builds turbines that use the tide. Based in Osaka.",
    why: "They hire their first data person and do not know what to ask. You have hired two.",
    facts: [
      {
        label: "Works on",
        value: "Energy from the tide",
        source: "Their website",
      },
      {
        label: "Team",
        value: "14 people",
        source: "Team page",
      },
      {
        label: "Open to talk",
        value: "Reads every message",
        source: "Their website",
      },
      {
        label: "Best way",
        value: "Email",
        source: "Contact page",
      },
    ],
    quotes: [
      {
        id: "P1",
        text: "We are about to hire our first data person and do not know what to ask.",
        source: "Podcast, 2 Dec",
      },
      {
        id: "P2",
        text: "Write to me. I read everything.",
        source: "Their website",
      },
    ],
    people: [
      {
        name: "Mei Tanaka",
        role: "Co-founder",
        state: "Verified",
      },
      {
        name: "Ren Sato",
        role: "Co-founder",
        state: "LinkedIn",
      },
    ],
    activity: [
      {
        time: "Today 08:10",
        text: "Message is ready",
      },
      {
        time: "3 Jan",
        text: "You kept Mei",
      },
      {
        time: "2 Jan",
        text: "We heard the podcast",
      },
    ],
  },
  draft: {
    to: "Mei Tanaka",
    role: "Co-founder, Tidal Loop",
    email: "mei@tidalloop.example",
    emailState: "Published",
    emailNote: "Listed on their website",
    subject: "Your first data hire",
    greeting: "Hi Mei,",
    groups: [
      {
        title: "What Mei said",
        proofs: [
          {
            id: "P1",
            title: "A question you can answer",
            quote: "We are about to hire our first data person and do not know what to ask.",
            source: "Podcast, 2 Dec",
          },
          {
            id: "P2",
            title: "Open to talk",
            quote: "Write to me. I read everything.",
            source: "Their website",
          },
        ],
      },
      {
        title: "About you",
        proofs: [
          {
            id: "Y1",
            title: "What you bring",
            quote: "Hired two data engineers in my last job.",
            source: "You told us, 27 Dec",
          },
        ],
      },
    ],
    body: [
      {
        text: "On the December podcast you said you do not know what to ask your first data person.",
        proofId: "P1",
      },
      {
        text: "I am a data engineer and have hired two. I can send the five questions that told me most.",
        proofId: "Y1",
      },
      {
        text: "You write that you read everything, so I kept this short.",
        proofId: "P2",
      },
      {
        text: "Would the questions help?",
        proofId: "",
      },
    ],
    short: [
      {
        text: "You said you do not know what to ask your first data person.",
        proofId: "P1",
      },
      {
        text: "I hired two and can send my five best questions.",
        proofId: "Y1",
      },
      {
        text: "Would that help?",
        proofId: "",
      },
    ],
    leftOut: {
      text: "Tidal Loop missed a launch date in October.",
      reason: "Left out. It does not help Mei and may hurt.",
    },
  },
  board: [
    {
      id: "written",
      name: "Written",
      sub: "Waits for your yes",
      cards: [
        {
          id: "mei-tanaka",
          name: "Mei Tanaka",
          sub: "Hires a first data person",
          label: "Read the message",
          action: {
            kind: "page",
            page: "write",
          },
          when: "Today",
          tone: "",
        },
        {
          id: "amara-obi",
          name: "Amara Obi",
          sub: "Looks for sensor advice",
          label: "Read the message",
          action: {
            kind: "page",
            page: "write",
          },
          when: "3 Jan",
          tone: "",
        },
        {
          id: "sofia-marin",
          name: "Sofia Marin",
          sub: "Went to your university",
          label: "Read the message",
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
      id: "sent",
      name: "Sent",
      sub: "One reminder, never two",
      cards: [
        {
          id: "ines-calder",
          name: "Ines Calder",
          sub: "Sent by contact form",
          label: "",
          action: {
            kind: "none",
          },
          when: "6 days",
          tone: "",
        },
        {
          id: "leila-farouk",
          name: "Leila Farouk",
          sub: "You were at the same event",
          label: "",
          action: {
            kind: "none",
          },
          when: "5 days",
          tone: "",
        },
        {
          id: "peter-novak",
          name: "Peter Novak",
          sub: "Was a data engineer too",
          label: "",
          action: {
            kind: "none",
          },
          when: "4 days",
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
          id: "daniel-osei",
          name: "Daniel Osei",
          sub: "Offers two times",
          label: "Answer Daniel",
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
      id: "call-booked",
      name: "Call booked",
      sub: "We prepare you",
      cards: [
        {
          id: "rafael-lima",
          name: "Rafael Lima",
          sub: "Wed 6 Jan, 11:00",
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
      id: "met",
      name: "Met",
      sub: "Keep your promises",
      cards: [
        {
          id: "hana-yousaf",
          name: "Hana Yousaf",
          sub: "You owe a link",
          label: "See what is next",
          action: {
            kind: "page",
            page: "done",
          },
          when: "5 days",
          tone: "am",
        },
        {
          id: "jonas-weber",
          name: "Jonas Weber",
          sub: "Say hello again in March",
          label: "Set for 2 March",
          action: {
            kind: "say",
            text: "We remind you on 2 March",
          },
          when: "7 days",
          tone: "gr",
        },
      ],
      more: 0,
    },
  ],
  boardNote: "1 said not now. Try again in summer.",
  thread: {
    who: "Daniel Osei",
    role: "Founder, Brightgrid",
    about: "The pipeline you rebuilt",
    messages: [
      {
        from: "You",
        time: "30 Dec, 11:20",
        text: "In your blog you say you rebuilt your data pipeline twice. I am doing the same now, for sensors in soil. Could I ask you three questions?",
      },
      {
        from: "Daniel Osei",
        time: "Today, 06:55",
        text: "Yes, gladly. We rebuilt that pipeline twice, so I have opinions. Wednesday 17:00 or Friday 10:00?",
      },
    ],
    wants: [
      {
        ask: "A time to talk",
        answer: "Friday at 10:00 is free. Wednesday is not",
      },
      {
        ask: "Your three questions",
        answer: "You wrote them on 30 December",
      },
    ],
    reply: [
      {
        text: "Friday at 10:00 is great, thank you Daniel.",
        proofId: "C1",
      },
      {
        text: "My three questions: what made you start again, what you kept, and what you would buy instead of build.",
        proofId: "Y1",
      },
    ],
    proofs: [
      {
        id: "C1",
        title: "Your calendar",
        quote: "Free on Friday 10:00. Busy on Wednesday 17:00",
      },
      {
        id: "Y1",
        title: "Your notes",
        quote: "Three questions, 30 December",
      },
    ],
  },
  prep: {
    who: "Rafael Lima",
    role: "Founder, Canopy Count",
    when: "Wednesday 6 January, 11:00",
    length: "25 minutes",
    goal: "Learn how Rafael got the first forest to share data",
    say: [
      {
        title: "Thank Rafael for the open data",
        why: "You used it in 2025",
        proofId: "R1",
      },
      {
        title: "Say you clean sensor data too",
        why: "Rafael wrote about it in June",
        proofId: "R2",
      },
      {
        title: "Ask how the first forest said yes",
        why: "Nobody asked in the podcasts we heard",
        proofId: "R3",
      },
    ],
    questions: [
      {
        ask: "What do you want to build?",
        answer: "You are still looking, and say so",
        source: "You told us",
      },
      {
        ask: "Can you help us with sensors?",
        answer: "Yes, two hours a month",
        source: "Your introduction",
      },
      {
        ask: "Who else should you meet?",
        answer: "Leila Farouk works on water",
        source: "Your list",
      },
      {
        ask: "Why should I share data?",
        answer: "You show what you found, for free",
        source: "Your message",
      },
    ],
    todo: [
      {
        text: "Read the June post",
        done: true,
      },
      {
        text: "Decide what you can offer",
        done: true,
      },
      {
        text: "Test your microphone",
        done: false,
      },
    ],
    about: "Rafael counts trees from the air. Before this, Rafael was a forest ranger.",
  },
  done: {
    title: "You met Hana Yousaf",
    text: "30 December, 40 minutes. You are two of five.",
    who: "Hana Yousaf",
    steps: [
      {
        when: "24 Dec",
        title: "Found",
        detail: "Also from Karachi",
      },
      {
        when: "26 Dec",
        title: "Message sent",
        detail: "You approved it",
      },
      {
        when: "27 Dec",
        title: "Answered",
        detail: "Same day",
      },
      {
        when: "30 Dec",
        title: "Met",
        detail: "40 minutes",
      },
      {
        when: "March",
        title: "Say hello again",
        detail: "We remind you",
      },
    ],
    quote: {
      text: "Talk to Mei. They need exactly this.",
      from: "Hana, in the call",
    },
    next: [
      {
        title: "Send Hana the notes",
        detail: "Five days late, with one honest line",
        label: "Read the message",
        action: {
          kind: "page",
          page: "write",
        },
        icon: "link",
      },
      {
        title: "Thank Hana for Mei",
        detail: "Written, two lines",
        label: "Read the thank you",
        action: {
          kind: "page",
          page: "write",
        },
        icon: "mail",
      },
      {
        title: "Meet two more like Hana",
        detail: "Karachi founders who work on heat",
        label: "Show me both",
        action: {
          kind: "page",
          page: "list",
        },
        icon: "ppl",
      },
    ],
    side: {
      title: "Worth remembering",
      points: [
        {
          title: "Sensors fail in the heat",
          detail: "Hana loses one in ten",
        },
        {
          title: "Hires in spring",
          detail: "A data role, part time",
        },
      ],
    },
  },
  report: {
    title: "4 of 7 people answered",
    trend: {
      title: "Messages and answers each week",
      unit: "Messages",
      points: [
        {
          label: "14 Dec",
          first: 0,
          second: 0,
        },
        {
          label: "21 Dec",
          first: 3,
          second: 2,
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
      title: "What makes people answer",
      bars: [
        {
          name: "You can help them",
          label: "1 of 1",
          share: 1,
        },
        {
          name: "Same problem",
          label: "2 of 3",
          share: 0.66,
        },
        {
          name: "Same city",
          label: "1 of 1",
          share: 1,
        },
        {
          name: "Same event",
          label: "0 of 2",
          share: 0.02,
        },
      ],
    },
    speed: {
      title: "How long they take to answer",
      bars: [
        {
          name: "Hana Yousaf",
          value: 1,
        },
        {
          name: "Jonas Weber",
          value: 2,
        },
        {
          name: "Rafael Lima",
          value: 4,
        },
        {
          name: "Daniel Osei",
          value: 5,
        },
      ],
      unit: "days",
    },
    leftOut: {
      title: "Left out this month, and why",
      bars: [
        {
          name: "Not a founder",
          count: 52,
        },
        {
          name: "Nothing in common",
          count: 31,
        },
        {
          name: "Asks not to be contacted",
          count: 14,
        },
        {
          name: "No way to reach them",
          count: 9,
        },
      ],
    },
  },
  rules: {
    title: "Who we pick",
    sliders: [
      {
        name: "Works with data",
        value: 5,
      },
      {
        name: "Says they are open to talk",
        value: 4,
      },
      {
        name: "You can help them",
        value: 5,
      },
      {
        name: "Near you or your city",
        value: 2,
      },
      {
        name: "Spoke this year",
        value: 3,
      },
    ],
    never: ["Investors", "People who ask for no messages"],
    preview: ["Mei Tanaka", "Amara Obi", "Grace Lin", "Daniel Osei", "Yusuf Demir"],
  },
  knows: [
    {
      title: "You told us",
      facts: [
        {
          text: "You are a data engineer",
          from: "On 24 Dec",
        },
        {
          text: "You want to learn, not to sell",
          from: "On 24 Dec",
        },
        {
          text: "No messages at the weekend",
          from: "On 28 Dec",
        },
      ],
    },
    {
      title: "We read it",
      facts: [
        {
          text: "Five years with sensor data",
          from: "Your website",
        },
        {
          text: "You hired two data engineers",
          from: "Your last talk",
        },
        {
          text: "You are from Karachi",
          from: "Your website",
        },
      ],
    },
    {
      title: "Our guess",
      facts: [
        {
          text: "You like people who build alone",
          from: "3 of the 4 you kept",
        },
        {
          text: "You may want to start something",
          from: "You asked twice about hiring",
        },
        {
          text: "You prefer mornings",
          from: "Your calendar",
        },
      ],
    },
  ],
  answer: {
    question: "Who can introduce me to Mei Tanaka?",
    steps: ["Read your 12 people", "Looked for shared talks and teams"],
    html: "<b>Hana Yousaf</b> can. Hana and Mei spoke at the same event in May, and Hana offered it on your call. Mei also reads every message, so writing yourself works too.",
    chart: {
      title: "Ways to reach Mei",
      bars: [
        {
          name: "Hana introduces you",
          value: 3,
          total: 3,
        },
        {
          name: "Write yourself",
          value: 2,
          total: 3,
        },
        {
          name: "Comment on a post",
          value: 1,
          total: 3,
        },
      ],
    },
    cards: [
      {
        name: "Hana Yousaf",
        why: "Offered an introduction on 30 December",
      },
      {
        name: "Your message to Mei",
        why: "Written, waits for your yes",
      },
    ],
    action: "Ask Hana for it",
    followUps: ["What do Hana and Mei share?", "Show who knows whom", "Write to Mei now"],
  },
  spoken: [
    "I just finished my call with Hana. I promised to send my pipeline notes",
    "Saved. I added it to your tasks for tomorrow and wrote a short message to go with it.",
    "Hana Yousaf",
    "Read the message",
  ],
  tasks: [
    {
      id: "answer-daniel",
      title: "Answer Daniel",
      about: "Brightgrid",
      due: "Today",
      label: "Answer Daniel",
      action: {
        kind: "page",
        page: "reply",
      },
      now: true,
    },
    {
      id: "read-the-message-to-mei",
      title: "Read the message to Mei",
      about: "Tidal Loop",
      due: "Today",
      label: "Read the message",
      action: {
        kind: "page",
        page: "write",
      },
      now: true,
    },
    {
      id: "send-hana-the-pipeline-notes",
      title: "Send Hana the pipeline notes",
      about: "You promised it",
      due: "Today",
      label: "Send the link",
      action: {
        kind: "page",
        page: "done",
      },
      now: true,
    },
    {
      id: "prepare-the-call-with-rafael",
      title: "Prepare the call with Rafael",
      about: "Canopy Count",
      due: "Tomorrow",
      label: "Prepare the call",
      action: {
        kind: "page",
        page: "prep",
      },
      now: false,
    },
    {
      id: "shorten-your-introduction",
      title: "Shorten your introduction",
      about: "It takes 40 seconds to read",
      due: "This week",
      label: "See the short one",
      action: {
        kind: "page",
        page: "intro",
      },
      now: false,
    },
    {
      id: "say-hello-to-jonas-again",
      title: "Say hello to Jonas again",
      about: "Heatmap Labs",
      due: "2 March",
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
      id: "daniel-osei-said-yes",
      title: "Daniel Osei said yes",
      text: "Offers Wednesday or Friday",
      time: "06:55",
      icon: "chat",
      label: "Answer Daniel",
      action: {
        kind: "page",
        page: "reply",
      },
      fresh: true,
    },
    {
      id: "your-call-with-rafael-is-on-wednesday",
      title: "Your call with Rafael is on Wednesday",
      text: "11:00, 25 minutes. Your notes are ready",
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
      id: "hana-still-waits-for-your-link",
      title: "Hana still waits for your link",
      text: "You promised it five days ago",
      time: "Yesterday",
      icon: "clock",
      label: "Send the link",
      action: {
        kind: "page",
        page: "done",
      },
      fresh: false,
    },
    {
      id: "mei-tanaka-asked-a-question-you-can-answer",
      title: "Mei Tanaka asked a question you can answer",
      text: "On a podcast about hiring",
      time: "Yesterday",
      icon: "mic",
      label: "Read the message",
      action: {
        kind: "page",
        page: "write",
      },
      fresh: false,
    },
    {
      id: "two-new-people-fit",
      title: "Two new people fit",
      text: "Both ask for data help",
      time: "Today",
      icon: "ppl",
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
      id: "listened-to-3-new-talks",
      time: "08:10",
      title: "Listened to 3 new talks",
      detail: "2 people fit",
      by: "Listener",
      action: {
        kind: "none",
      },
    },
    {
      id: "daniel-osei-answered",
      time: "06:55",
      title: "Daniel Osei answered",
      detail: "We wrote an answer for you",
      by: "Writer",
      action: {
        kind: "page",
        page: "reply",
      },
    },
    {
      id: "you-approved-the-message-to-peter-novak",
      time: "Yesterday 21:05",
      title: "You approved the message to Peter Novak",
      detail: "Sent by LinkedIn, by you",
      by: "You",
      action: {
        kind: "none",
      },
    },
    {
      id: "you-changed-your-reason",
      time: "Yesterday 20:40",
      title: "You changed your reason",
      detail: "From work to learning",
      by: "You",
      action: {
        kind: "undo",
      },
    },
    {
      id: "booked-a-call-with-rafael-lima",
      time: "2 Jan",
      title: "Booked a call with Rafael Lima",
      detail: "In your calendar",
      by: "You",
      action: {
        kind: "none",
      },
    },
    {
      id: "left-out-6-people",
      time: "31 Dec",
      title: "Left out 6 people",
      detail: "They ask for no messages",
      by: "Finder",
      action: {
        kind: "none",
      },
    },
    {
      id: "you-met-hana-yousaf",
      time: "30 Dec",
      title: "You met Hana Yousaf",
      detail: "40 minutes, 2 promises",
      by: "You",
      action: {
        kind: "page",
        page: "done",
      },
    },
    {
      id: "you-met-jonas-weber",
      time: "28 Dec",
      title: "You met Jonas Weber",
      detail: "30 minutes, no promises",
      by: "You",
      action: {
        kind: "none",
      },
    },
  ],
  live: {
    title: "Looking for new people",
    helpers: [
      {
        name: "Finder",
        does: "Finds founders",
        spans: [
          {
            start: 0,
            length: 28,
          },
          {
            start: 32,
            length: 24,
          },
        ],
        now: "Reading an event page",
      },
      {
        name: "Listener",
        does: "Hears talks and podcasts",
        spans: [
          {
            start: 6,
            length: 46,
          },
        ],
        now: "Podcast, minute 14 of 32",
      },
      {
        name: "Link finder",
        does: "Finds what you share",
        spans: [
          {
            start: 30,
            length: 18,
          },
        ],
        now: "Grace Lin: sensors",
      },
      {
        name: "Manners check",
        does: "Leaves out who wants no messages",
        spans: [
          {
            start: 40,
            length: 10,
          },
        ],
        now: "2 people left out",
      },
      {
        name: "Writer",
        does: "Writes your message",
        spans: [],
        now: "Starts when a person fits",
      },
    ],
    page: {
      source: "Climate Founders podcast, minute 14",
      before: "Honestly, we need",
      mark: "someone who has cleaned sensor data",
      after: "before. We keep guessing.",
    },
    found: [
      {
        name: "Grace Lin, Loop Battery",
        why: "Needs sensor data help",
        fit: "You can help",
        index: 2,
      },
      {
        name: "Yusuf Demir, Windward",
        why: "Works with weather data",
        fit: "Same topic",
        index: 1,
      },
      {
        name: "Ola Berg, Fjord Heat",
        why: "",
        fit: "",
        index: 0,
      },
    ],
  },
};

export const states: SetupStates = {
  noSite: {
    title: "Tell us one thing about you",
    first: "What do you do?",
    firstValue: "Data engineer",
    firstFrom: "From what you typed",
    second: "Why do you want to meet them?",
    secondHint: "For example: to learn how they started",
    choices: ["To learn", "To find work", "To start something", "To help"],
    other: "Add a link about me",
  },
  blocked: {
    title: "We cannot open the profile you added",
    text: "It is private. Two short answers are enough to go on.",
    log: "The profile is private",
    button: "Try another link",
  },
  fix: {
    index: 3,
    value: "Karachi",
    source: "You told us",
  },
  nothing: {
    title: "No climate founder in Karachi fits yet",
    text: "We found 11 founders there. None works on climate.",
    changes: [
      {
        name: "Look in all of Pakistan",
        adds: "Adds 5 people",
      },
      {
        name: "Look anywhere",
        adds: "Adds 23 people",
      },
      {
        name: "Include people who fund climate work",
        adds: "Adds 3 people",
      },
    ],
  },
  few: {
    title: "Only 2 people fit exactly",
    text: "You asked for Karachi only. Looking in all of Pakistan would add 5.",
    button: "Look in all of Pakistan",
  },
  sourceDown: {
    title: "One events site did not answer",
    text: "We used talks and personal websites instead, and look again in an hour. You do not need to do anything.",
  },
  failed: "Checking how to reach people failed on our side. The people below are safe.",
  sources: [
    {
      name: "Their talk",
      when: "14 Nov",
    },
    {
      name: "Their website",
      when: "Read today",
    },
    {
      name: "Their latest post",
      when: "3 Dec",
    },
  ],
  near: [
    {
      name: "Hana Yousaf, Coolroof",
      why: "From Karachi, now lives in Lisbon",
    },
    {
      name: "Daniel Osei, Brightgrid",
      why: "In Accra, not Karachi",
    },
    {
      name: "Mei Tanaka, Tidal Loop",
      why: "In Osaka, not Karachi",
    },
  ],
};

export const extras: Extras = {
  next: [
    {
      when: "Today, 16:00",
      title: "Daniel’s two times run out",
      detail: "Pick one before they are gone",
      label: "Pick a time",
      action: {
        kind: "page",
        page: "reply",
      },
    },
    {
      when: "Tomorrow, 10:30",
      title: "Your call with Rafael starts soon",
      detail: "With your three questions",
      label: "See the questions",
      action: {
        kind: "page",
        page: "prep",
      },
    },
    {
      when: "Friday, 09:00",
      title: "Say thanks to Hana",
      detail: "Two lines, already written",
      label: "Read it",
      action: {
        kind: "page",
        page: "write",
      },
    },
  ],
  reportIdeas: [
    {
      icon: "chat",
      title: "Offer help first",
      why: "People you can help answered most",
      label: "Show who I can help",
      action: {
        kind: "page",
        page: "list",
      },
    },
    {
      icon: "ppl",
      title: "Ask Hana to introduce you",
      why: "They know three people on your list",
      label: "See the three",
      action: {
        kind: "page",
        page: "links",
      },
    },
    {
      icon: "clock",
      title: "Write on Tuesday morning",
      why: "4 of 5 answers came to those",
      label: "Send on Tuesdays",
      action: {
        kind: "say",
        text: "Messages now go out on Tuesday morning",
      },
    },
  ],
  closeCalls: [
    {
      name: "Karin Holm",
      why: "Raising money until June",
      button: "Ask in June",
    },
    {
      name: "Paul Reiter",
      why: "Invests, does not build",
      button: "Let them in",
    },
    {
      name: "Nadia Rahimi",
      why: "Asks for no messages",
      button: "Keep them out",
    },
  ],
  beforeAfter: [
    {
      before: "I would love to pick your brain",
      after: "How did you clean the first year of sensor data?",
      note: "You changed this 3 times",
    },
    {
      before: "Let me know if you ever have time",
      after: "Would 15 minutes on Tuesday work?",
      note: "You cut it every time",
    },
  ],
  questions: [
    {
      ask: "What can you help others with?",
      why: "People answer more when you offer something",
      choices: ["Data pipelines", "Hiring data people"],
    },
    {
      ask: "Which events do you go to?",
      why: "We can find who else is there",
      choices: ["Add an event", "None now"],
    },
    {
      ask: "Do you want to start something?",
      why: "You asked about hiring twice",
      choices: ["Maybe", "No, only learn"],
    },
  ],
  connections: [
    {
      icon: "link",
      name: "LinkedIn",
      why: "4 people on your list are easiest to reach there",
    },
    {
      icon: "cal",
      name: "Google Calendar",
      why: "Connected. We offer only times you have free",
    },
    {
      icon: "file",
      name: "Notion",
      why: "What each person told you, in your own notes",
    },
  ],
  talk: ["Do all three by voice", "I read each message aloud. You say send, change or skip."],
};
