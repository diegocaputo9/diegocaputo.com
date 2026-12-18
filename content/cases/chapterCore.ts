// ChapterCore case study (/ai/chaptercore/). Sources: Diego's System Showdown
// deck (ChapterCore_SystemShowdown V2.pptx), its script, the working prototype
// (chaptercore.html) in ~/Desktop/Auburn/Competitions/System Showdown, and
// Auburn Engineering's news story (Apr 2026). The validation numbers are the
// pilot's success targets, not results: ChapterCore is not deployed yet.

import type { CaseHeader } from "@/components/case/CaseLayout";

export const caseStudy: CaseHeader = {
  path: "/ai/chaptercore",
  title: "ChapterCore",
  subtitle: "A systems-engineered operations platform for student organizations",
  lede:
    "Every year a student chapter's officers graduate and take its documents, contacts and know-how with them. I designed ChapterCore with systems engineering methods, from stakeholder needs to an operational view and a verification plan, and built a working prototype. It won the INCOSE Systems Showdown.",
  headline: { value: "1st", label: "place", sub: "INCOSE Systems Showdown, Auburn, 23 March 2026 · $1,000 prize" },
  facts: [
    ["Track", "AI & software · systems engineering"],
    ["Team", "Solo"],
    ["My part", "System architecture, requirements, working prototype"],
    ["Dates", "February - March 2026"],
    ["Methods", "Stakeholder analysis, OV-1, UML use cases, V-model"],
    ["Prototype", "Mobile web app, built with AI-assisted coding"],
  ],
  tags: ["systems-engineering", "incose", "requirements", "v-model", "prototype"],
};

export const sections = [
  { id: "problem", label: "Problem" },
  { id: "approach", label: "Approach" },
  { id: "prototype", label: "Prototype" },
  { id: "validation", label: "Validation plan" },
  { id: "next", label: "Limits and next" },
];

// The to-be system: two layers, eight modules, each with a measurable outcome.
export const layers = [
  {
    name: "Operations & compliance",
    who: "Officers",
    modules: [
      ["Deadlines & requirements", "0 missed deadlines a semester"],
      ["Internal docs & bylaws", "100% kept across boards"],
      ["Document storage", "Searchable, versioned archive"],
      ["Funding & grants", "Every request tracked"],
      ["Elections", "Auditable, timestamped votes"],
      ["Room reservation", "Booking confirmed in < 2 min"],
    ],
  },
  {
    name: "Engagement & recognition",
    who: "Members",
    modules: [
      ["Check-in / check-out", "Attendance logged in < 10 s"],
      ["Leaderboard & reward tiers", "≥ 30% rise in attendance"],
    ],
  },
] as const;

export const method = [
  ["As-is", "Mapped how a chapter runs today: 8+ disconnected tools (AU Involve, Outlook, GroupMe, WhatsApp, national portals, Excel and Word on personal laptops, Forms for attendance) and personal memory."],
  ["Stakeholders", "Interviews and surveys with officers and members, plus the needs of Student Affairs, the department, national organizations, industry partners, advisors and Auburn IT."],
  ["Requirements", "Functional and non-functional requirements per module, e.g. a versioned document library kept across officer generations, and role-based access with an audit trail."],
  ["OV-1", "An operational view: an officer-facing and a member-facing layer on one shared data layer (role-based access, audit trail, real-time sync), with Auburn SSO, AU Involve and messaging integrations."],
  ["Use cases", "UC-01, a member attends and earns points; UC-02, the outgoing officer hands the chapter over through a generated checklist, so the new board starts on day one."],
] as const;

export const targets = [
  { test: "Officer handoff time", outcome: "≥ 25% less", detail: "Measured before the pilot, then surveyed after." },
  { test: "Event attendance", outcome: "≥ 30% more", detail: "Against each chapter's baseline attendance rate." },
  { test: "Compliance deadlines", outcome: "0 missed", detail: "Deadline hit rate tracked weekly during the semester." },
  { test: "Officer satisfaction", outcome: "≥ 80%", detail: "Survey after the pilot." },
];

export const limits = [
  "Not deployed yet: the prototype runs on sample data, and the targets above are what a pilot would have to show.",
  "National organization portals each use their own format, so those integrations would be built case by case.",
  "Next: a one-semester pilot with 2-3 Auburn chapters, baseline first, validated by officers, members, Student Affairs and a faculty advisor.",
];
