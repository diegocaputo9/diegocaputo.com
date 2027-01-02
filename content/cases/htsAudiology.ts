// Hearing & Tinnitus Solutions case study (/ai/hts-audiology/). Sources: Dr. Melton's
// brief (~/Desktop/Dr. Melton Website/Dr. Robert Project.docx), the site repository
// (hts-audiology: PRODUCT.md, docs/claude-code-handoff.md) and Diego's private
// before/after notes. Results are left out on purpose until the new site is live:
// add the 30 and 90 day figures to `control` (and the headline) after launch.
// Clinic business numbers (calls, visits) need Dr. Melton's OK before they go here.

import type { CaseHeader } from "@/components/case/CaseLayout";

export const siteUrl = "https://htsaudiology.com";

export const caseStudy: CaseHeader = {
  path: "/ai/hts-audiology",
  title: "HTS Audiology",
  subtitle: "A hearing clinic's path to care, value stream mapped and rebuilt as its website",
  lede:
    "Hearing & Tinnitus Solutions is Dr. Robert Melton's independent audiology practice in Pagosa Springs, Colorado. Its website is where most patients start: find the clinic, understand the options, then call or book. I ran the rebuild as a DMAIC project: map that path, measure the old site, remove the waste and leave the clinic a control plan.",
  headline: { value: "0", label: "patient data stored", sub: "No accounts, database, analytics or ad pixels · results posted 30 and 90 days after launch" },
  facts: [
    ["Track", "AI & software · process improvement"],
    ["Client", "Hearing & Tinnitus Solutions, P.C."],
    ["My part", "Process mapping, requirements, design, build and launch"],
    ["Dates", "November 2026 - live 1 January 2027"],
    ["Method", "DMAIC, value stream mapping, voice of the customer"],
    ["Stack", "Next.js, React, TypeScript, Tailwind CSS, static export"],
  ],
  tags: ["dmaic", "value-stream-mapping", "healthcare", "accessibility", "privacy-by-design"],
};

export const sections = [
  { id: "define", label: "Define" },
  { id: "measure", label: "Measure" },
  { id: "analyze", label: "Analyze" },
  { id: "improve", label: "Improve" },
  { id: "control", label: "Control" },
];

// SIPOC of the patient's path to care.
export const sipoc = [
  ["Suppliers", "Google Search and Maps, the clinic's Google profile, its scheduling service, the clinic team"],
  ["Inputs", "A hearing or tinnitus concern, the clinic's services, prices, hours and coverage"],
  ["Process", "Search → learn → decide → call or book → visit"],
  ["Outputs", "Calls, appointment requests, direction requests"],
  ["Customers", "Patients and their families, many of them older, in southwest Colorado and northwest New Mexico, some Spanish speaking"],
] as const;

// Voice of the customer → critical to quality requirement → how it is checked.
export const ctqs = [
  { test: "Reach the clinic fast", outcome: "1 tap", detail: "Call and Book stay within thumb reach on phones; the phone number opens the dialer." },
  { test: "Read it easily", outcome: "≥ 13 px", detail: "All interface text; main reading text 16 px. Keyboard, screen reader and reduced motion work." },
  { test: "Load fast on rural phone connections", outcome: "≥ 90", detail: "Google Lighthouse phone performance on every main page." },
  { test: "Trust it with health questions", outcome: "0 stored", detail: "The site collects and stores no patient data; health claims carry sources." },
  { test: "Read it in Spanish", outcome: "100%", detail: "Every page, form, check-in and accessible label in English and Spanish." },
];

// The value stream of a new patient's path: the waste to design out at each
// step and the countermeasure built for it. Only "Search" (slow phone scores),
// "Learn" (Dr. Melton's brief) and "Visit" (conflicting email addresses, phone
// accessibility scores) are documented on the old site; the rest are risks.
export const stream = [
  { step: "Search", waste: "Waiting: pages slow to load on a phone signal", fix: "Static pages, images sized per screen, video and map load last" },
  { step: "Learn", waste: "Overprocessing: graphics that take up space before the answer", fix: "One page per need: hearing, tinnitus, cognition, five care families" },
  { step: "Decide", waste: "Searching: cost, coverage and who you will see", fix: "Published visit prices and coverage, the real care team, a 5 question tinnitus check-in" },
  { step: "Call or book", waste: "Motion: scrolling back to find the number or the booking", fix: "A Call and Book bar in thumb reach on phones" },
  { step: "Visit", waste: "Defects: conflicting contact details, hard to read text", fix: "One source for phone, email, hours and prices; 13 px minimum; English and Spanish" },
] as const;

export const improvements = [
  ["Flow", "One path per need: dedicated Hearing, Tinnitus and Cognition pages, five care families with every service inside them, and a services directory."],
  ["Pull", "Call and Book within thumb reach: a bar at the bottom of every phone screen and a Book button in the header on computers. The booking page shows the two published visit prices beside the clinic's own request calendar."],
  ["Speed as a spec", "A static Next.js export with no server to wait on: the hero video downloads only after the page has loaded, the map loads as you approach it, and images come in the size each screen needs."],
  ["Readable by design", "At least 13 px for every label and 16 px for reading text, written for older visitors, with keyboard access, reduced motion and automated accessibility checks."],
  ["Two languages", "English by default and a complete Spanish version, including the tinnitus check-in, the contact form and the privacy notice."],
  ["Privacy by design", "No patient accounts, database, analytics or ad pixels. The contact form opens a draft in the visitor's own email app, and the tinnitus check-in answers never leave the browser."],
] as const;

// Error-proofing built into how the site is kept.
export const pokaYoke = [
  "One source of truth for the phone number, hours, address and visit prices: change it once and every page follows, so they cannot disagree.",
  "The tinnitus check-in scoring has automated tests, and it is labeled as a reflection, not the validated Tinnitus Functional Index.",
  "Every change is built and published to a password protected test address first; nothing reaches the clinic's domain until it passes there.",
  "No invented staff, reviews or outcomes: portraits and credentials come from the clinic, and generated illustrations are disclosed in the privacy notice.",
];

// Control plan. Baseline recorded on the old site, 29 December 2026; results go
// in `detail` after launch.
export const control = [
  { test: "Phone speed and accessibility", outcome: "Lighthouse", detail: "Home, services, our people and contact, against the old site's scores. 30 and 90 days after launch." },
  { test: "Calls, directions, website clicks", outcome: "Google profile", detail: "Per month, against the six months before launch." },
  { test: "Visitors", outcome: "Server logs", detail: "Unique visitors per month, before and after." },
  { test: "Search", outcome: "Search Console", detail: "Clicks, impressions and average position, from the baseline set before launch." },
];

export const next = [
  "Results here 30 and 90 days after launch. Season, advertising and other changes also move these numbers, so they will be reported as changes since launch, not as caused by the website alone.",
  "Real time online booking once the clinic's scheduling system supports it: open slots, automatic reservations and staff blocking.",
  "A licensed Tinnitus Functional Index to replace the reflection, only with the copyright holder's written permission.",
];
