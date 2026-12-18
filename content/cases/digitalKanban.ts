// Digital Heijunka & Kanban case study (/ai/digital-kanban/). Sources: the
// project folder ~/Desktop/Digital Kanban (tiger-motors-kanban/README.md, db/,
// tests/, git history: 49 commits, Nov 16 - Dec 17 2026) and the lab's SOP
// "Go to Manual Kanban" (MK 001 Rev 0.3) with its 3-sheet OCAP. No classroom
// results are claimed: only what the code and its tests show.

import type { CaseHeader } from "@/components/case/CaseLayout";

export const caseStudy: CaseHeader = {
  path: "/ai/digital-kanban",
  title: "Digital Kanban",
  subtitle: "Heijunka leveling, pull signals and live OEE for a mixed-model assembly line",
  lede:
    "A shared, real-time production control system for the Tiger Motors learning factory: a heijunka schedule releases the customer mix, each station's tablet shows its next kanban against takt, and the instructor watches OEE build up live. When the system goes down, the line switches to paper kanban with a written OCAP.",
  headline: { value: "47/47", label: "demand mixes verified", sub: "every Model A / Model T mix in both run modes, in database tests" },
  facts: [
    ["Track", "AI & software · production control"],
    ["Role", "Designer and developer, AI-assisted"],
    ["For", "Tiger Motors learning factory, Auburn"],
    ["Dates", "November - December 2026"],
    ["Stack", "JavaScript, Supabase (Postgres, Realtime), GitHub Pages, GitHub Actions"],
    ["Screens", "4 station tablets + instructor (8 views)"],
  ],
  tags: ["heijunka", "kanban", "pull-system", "oee", "realtime"],
};

export const sections = [
  { id: "problem", label: "Problem" },
  { id: "approach", label: "Approach" },
  { id: "result", label: "Verification" },
  { id: "disruption", label: "When it goes down" },
  { id: "next", label: "Limits and next" },
];

// The pull chain the database enforces, from customer demand back upstream.
export const chain = [
  ["Heijunka release", "The schedule releases leveled packets of orders, e.g. 30 cars as 20 Model T and 10 Model A in the pattern A T T A T T, one packet every 7.5 minutes."],
  ["Station 11, the pacemaker", "Builds the released order, withdraws from supermarket 2 and sends a kanban upstream to Station 6."],
  ["Station 6", "Withdraws from supermarket 1, replenishes supermarket 2 and sends a kanban to Station 1."],
  ["Station 1", "Replenishes supermarket 1. Nothing is built without a signal from downstream."],
  ["Spare tire", "Special orders (spare tire) are spread through the run, never closer than 225 s, the cell's capability."],
  ["Live OEE", "Availability × Performance × Quality, updated every second from the run clock, Station 11 completions and the Station 15 quality check."],
] as const;

export const results = [
  { test: "Demand mixes", outcome: "47 / 47", detail: "Every possible T/A mix in the 40- and 20-minute modes: release times, the short last packet and the full pull chain." },
  { test: "Database tests", outcome: "19 suites", detail: "Pull chain, supermarket stock conservation, retries, pause, conveyor fault, OEE and run history; each runs in a rolled-back transaction." },
  { test: "Station access", outcome: "Isolated", detail: "Each tablet's link can only see and act on its own station; cross-station actions, URL tampering and invalid keys are refused by the database." },
  { test: "Double taps and lost replies", outcome: "No duplicates", detail: "Every action carries a request ID, so a retry or a second tap can't complete an extra car." },
  { test: "Screens", outcome: "8 sizes", detail: "Chromium and Safari's WebKit at eight viewports, iPad landscape and portrait: the Next button never moves and nothing scrolls." },
];

// Training disruptions the instructor can trigger.
export const disruptions = [
  "Ransomware drill: every station locks with a simulated attack screen (nothing is encrypted). Production doesn't stop; the line moves to paper.",
  "Conveyor fault: stations hold while the clock and releases keep going, so the lost availability shows up in OEE.",
  "Pause: a planned stop, excluded from availability, with every station on a calm \"Production paused\" screen.",
];

export const ocap = [
  ["Stop safely", "Operators secure the car in hand and start nothing new; the cell leader records the run minute."],
  ["Get the kit", "Heijunka box, blue Model T and orange Model A cards, posts for stations 6 and 1, timer and tally sheet."],
  ["Count", "New cards left = demand - good completed - open authorized, by model."],
  ["Resume on paper", "Release the remaining cards at their original times. Downtime ends when the cell leader reports \"Physical kanban running\"."],
] as const;

export const limits = [
  "Tested in browser emulation and in the database; physical iPads were not available for the screen checks.",
  "Supermarket counts are calculated from the pull signals, not scanned, so a withdrawal is assumed rather than observed.",
  "Cycle time is fixed at 60 s in the takt planner (beta) for now.",
  "No classroom results yet: the next step is to run it with students and compare lead time and OEE against the paper-only line.",
];
