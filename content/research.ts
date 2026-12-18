import type { GalleryItem } from "./site";
// Research papers, described for the site from the manuscripts in
// ~/Desktop/C.I. OpEx and ~/Desktop/Dissertation Lego Lab (Nov 2026).
// These are plain-language descriptions, not the submitted abstracts.
// All three are work in progress: statuses say where each is headed.

export type Paper = {
  slug: string;
  title: string;
  short: string;
  authors: string;
  venue: string;
  type: string;
  status: string;
  year: string;
  summary: string; // one or two sentences for the home page
  sections: { label: string; text: string }[];
  keywords: string[];
  link?: { label: string; href: string };
  page: string; // the paper's full page on this site
  // the full paper as a PDF in public/research/, added once it's accepted or
  // published (Diego, 2026-12-18); shows a button on the card and the paper page
  pdf?: string;
};

export const researchIntro = {
  dissertation:
    "My dissertation studies how Lean manufacturing training is designed, delivered and evaluated, and what changes when training itself is built with Lean principles.",
  thread:
    "The three papers below follow one line of work: what industry needs to sustain improvement, how Lean is taught today and what that teaching wastes, and a platform designed to remove that waste.",
  context:
    "I am a PhD student in Industrial and Systems Engineering at Auburn University. The research grows out of teaching: I run the labs and give lectures in Auburn's Lean Systems course each semester, and I am the lead developer of the Tiger Motors Lean Education Center, the NSF-funded (DUE-2417082) learning platform for Auburn's Integrated Manufacturing Facility.",
};

export const papers: Paper[] = [
  {
    slug: "ci-opex",
    page: "/research/opex-framework/",
    title:
      "Building Blocks for a Continuous Improvement-Driven Operational Excellence Program: A Synthesis of Systematic Literature and Industry Expert Roundtable Insights",
    short: "Building blocks for a CI-driven OpEx program",
    authors: "Diego Caputo, Caitlin Tran, Ethan Andrews, Allison Ledford, Gregory Harris",
    venue: "The TQM Journal",
    type: "Meta-review and industry roundtable",
    status: "Passed editor screening, awaiting reviewers",
    year: "2026",
    summary:
      "Compares what 22 systematic reviews say about continuous improvement with what plant leaders actually prioritize, and turns the gap into a five-phase, culture-first framework.",
    sections: [
      {
        label: "Purpose",
        text: "Continuous improvement and operational excellence are well studied, but the evidence is spread across many separate reviews and is rarely checked against what practitioners say matters. This study asks what industry emphasizes when it builds a CI-driven OpEx program, and where that agrees or disagrees with the academic literature.",
      },
      {
        label: "Design",
        text: "Two evidence streams side by side: a review of 22 published systematic reviews on CI and OpEx, found through a PRISMA-guided search, and a structured roundtable with CI and OpEx leaders from cement, automotive, commercial-vehicle and wood-products manufacturing. Each speaker's input was coded against eleven themes for depth.",
      },
      {
        label: "Findings",
        text: "The literature talks mostly about methods and toolkits: Lean, Six Sigma, DMAIC. Practitioners talk about the management system that keeps improvement alive: a people-first culture, the right KPIs, sustainment, operator voice, training and standards. Sustainment stands out: central for practitioners, yet covered by only 4 of the 22 reviews.",
      },
      {
        label: "Practical implications",
        text: "A five-phase sequence for building a CI-driven OpEx program that starts with culture: foundation building, employee engagement, process implementation, sustainment, and leadership and change management.",
      },
    ],
    keywords: ["Operational excellence", "Continuous improvement", "Meta-review", "Lean", "Six Sigma", "Industry roundtable"],
  },
  {
    slug: "lean-training-review",
    page: "/research/lean-training-review/",
    title:
      "Using Lean Thinking to Evaluate How Lean Manufacturing Is Taught: A Systematic Review and Waste-Based Taxonomy of Training Delivery Methods",
    short: "Using Lean thinking to evaluate how Lean is taught",
    authors: "Diego Caputo et al.",
    venue: "ASEE Annual Conference & Exposition 2027",
    type: "Systematic literature review",
    status: "Abstract accepted",
    year: "2027",
    summary:
      "Treats Lean training as a production process, with the learner as the unit of flow, and maps which of the seven wastes each way of teaching Lean carries, across 104 studies.",
    sections: [
      {
        label: "Purpose",
        text: "Lean is taught through classes, hands-on games, learning factories, simulations, virtual reality, online modules and company programs. Studies of these methods usually ask whether people learned, not what the training process itself costs. This review applies Lean to Lean training: if the learner is the unit of flow, what waste does each delivery method carry?",
      },
      {
        label: "Design",
        text: "A PRISMA 2020 systematic review of Scopus, Web of Science and IEEE Xplore from 2000 to 2026. Of 9,048 records, 104 peer-reviewed studies met the criteria. Each was classified with a two-dimensional taxonomy (physical or virtual, experience-based or not) and coded for Ohno's seven wastes. Coding was drafted with AI assistance, verified by the first author and double-coded on a sample by a second reviewer.",
      },
      {
        label: "Preliminary findings",
        text: "Physical, in-person formats dominate (games 35%, learning factories 27%), and 48 studies report no evaluation or only learner opinions. Waiting and transportation are present in 99 and 98 of the 104 studies, and overprocessing in 68. Remote formats avoid travel, but only 1 of 11 fully remote formats lets learners work with real equipment: a trade-off between access and hands-on fidelity. No study used Lean waste to evaluate training delivery.",
      },
      {
        label: "Contribution",
        text: "A map of how Lean manufacturing is taught, a reusable taxonomy of delivery methods, and a waste-based lens that educators and industry trainers can use to choose and improve training designs.",
      },
    ],
    keywords: ["Lean training", "Systematic review", "PRISMA 2020", "Seven wastes", "Learning factories", "AI-assisted coding"],
  },
  {
    slug: "tiger-motors-platform",
    page: "/research/tiger-motors-platform/",
    title:
      "Extending Experiential Lean Manufacturing Education Beyond the Laboratory: An Immersive Digital Platform for the Electronics Manufacturing Workforce",
    short: "An immersive digital platform for Lean education",
    authors: "Diego Caputo, Gonzalo Gil, Tom Devall, Jorge Valenzuela",
    venue: "SMTA Pan Pacific Strategic Electronics Symposium 2027",
    type: "Platform design and evaluation",
    status: "Abstract accepted",
    year: "2027",
    summary:
      "The Tiger Motors Lean Education Center, with each design decision mapped to the training waste it removes. Quiz scores rose from 50-56% to 80-86% across 148 students.",
    sections: [
      {
        label: "Purpose",
        text: "Electronics and automotive manufacturers need people who can run and improve high-volume assembly systems, and Lean is learned best by doing. Hands-on labs deliver that, but they require travel, fixed schedules and floor space. This paper designs training that keeps the hands-on experience while removing those wastes.",
      },
      {
        label: "Design",
        text: "The Tiger Motors Lean Education Center, an open web platform built at Auburn under the NSF IUSE: EDU program (DUE-2417082). It brings a 4,000 sq ft Integrated Manufacturing Facility (U-shaped cells, a conveyor line, an AS/RS, kanban and heijunka pull) to any browser through the Lean House: lectures, 360° tours and video of students running the line before and after kaizen, guided 5S and value stream mapping activities, quizzes and a certificate.",
      },
      {
        label: "Results",
        text: "Teams from more than 20 organizations have trained with it, including Honda, GE Aerospace and Brose. Across 148 students in 2025-26, quiz scores rose from 50-56% to 80-86% in the 5S and value stream mapping modules (p < .001), and graduate students using video access scored about the same on the final exam as those in the physical lab (80.6% vs. 83.4%).",
      },
      {
        label: "Practical implications",
        text: "A reusable waste-to-design mapping for manufacturers and universities that want to scale experiential training without building more labs, including how to capture an existing line in 360° media and sequence content around it.",
      },
    ],
    keywords: ["Workforce development", "Learning factory", "360° virtual laboratory", "Immersive learning", "Lean manufacturing"],
    link: { label: "Visit tigermotorslean.com", href: "https://tigermotorslean.com" },
  },
];

// Released reports. Source: ~/Desktop/C.I. OpEx/07 Reports, Literature and Background/OpEx Poster.
export const reports = [
  {
    slug: "ci-opex-report",
    title: "Building an Operational Excellence Program",
    series: "ICAMS Technical Report 24-01",
    publisher: "Auburn University / ICAMS",
    date: "October 2024",
    authors: "Caitlin Tran, Allison Ledford, Ethan Andrews, Diego Caputo, Gregory Harris",
    summary:
      "Findings from a CI/OpEx roundtable with industry experts held at Auburn's Samuel Ginn College of Engineering on April 24, 2024, compared against the academic literature. An AI-assisted analysis of the transcript identifies the key characteristics of successful OpEx programs and a systematic approach for building one. It is the starting point for the TQM Journal manuscript above.",
    funding:
      "Funded by the Interdisciplinary Center for Advanced Manufacturing Systems (ICAMS) through the Industrial Base Analysis and Sustainment office of the Office of the Secretary of Defense.",
    // local copy opens in the in-page PDF viewer; source is the official ICAMS URL
    pdf: "/research/ci-opex-technical-report-24-01.pdf",
    source: "https://eng.auburn.edu/icams/CI-OpEx-Technical-Report-24-01.pdf",
    image: "/research/ci-opex-report-24-01-480.webp",
    imageSet: "/research/ci-opex-report-24-01-480.webp 480w, /research/ci-opex-report-24-01-960.webp 960w",
    alt: "Cover of ICAMS Technical Report 24-01, Building an Operational Excellence Program",
  },
];

export const presentations: {
  title: string;
  venue: string;
  year: string;
  note?: string;
  // poster PDF plus a small preview image (public/research)
  poster?: { href: string; image: string; imageSet: string; alt: string };
  photo?: GalleryItem; // presenting the poster, shown beside its thumbnail
}[] = [
  {
    title: "Strategies for building an Operational Excellence program",
    venue: "2025 Huntsville Research Symposium, Auburn University Research and Innovation Campus, Huntsville, AL",
    year: "2025",
    note: "With Caitlin Tran, Ethan Andrews, Allison Ledford and Gregory Harris. Literature review, industry roundtable and AI-assisted analysis condensed into a five-phase OpEx framework; funded by ICAMS.",
    poster: {
      href: "/research/ci-opex-poster-2025.pdf",
      image: "/research/ci-opex-poster-2025-480.webp",
      imageSet: "/research/ci-opex-poster-2025-480.webp 480w, /research/ci-opex-poster-2025-960.webp 960w",
      alt: "Poster: Strategies for Building an Operational Excellence Program, by Caitlin Tran, Ethan Andrews, Diego Caputo, Allison Ledford and Gregory Harris",
    },
  },
  // Year and title confirmed from the poster file and the conference program
  // (Sept 19-21, 2022, Hyatt Regency Perimeter, Atlanta); the CV had "2023, to confirm".
  {
    title: "Tiger Motors Lean Education Center: Student Built, Experimental Lean Learning",
    venue: "IISE Lean Six Sigma & Data Science Conference 2022, Atlanta, GA",
    year: "2022",
    note: "Poster with Wa'ad Tarman, Victoria Ballard and Tom Devall on the student-built lean lab: lean tools, gemba learning and lab technology. Won the student Lean Kahoot challenge.",
    poster: {
      href: "/research/iise-2022-poster.pdf",
      image: "/research/iise-2022-poster-480.webp",
      imageSet: "/research/iise-2022-poster-480.webp 480w, /research/iise-2022-poster-960.webp 960w",
      alt: "Poster: Tiger Motors Lean Education Center, Student Built – Experimental Lean Learning, by Diego Caputo, Wa'ad Tarman, Victoria Ballard and Tom Devall",
    },
    photo: {
      thumb: "/research/iise-2022-presenting-800.webp",
      thumbSet: "/research/iise-2022-presenting-800.webp 800w, /research/iise-2022-presenting-1600.webp 1600w",
      src: "/research/iise-2022-presenting-1600.webp",
      alt: "Diego Caputo and a co-presenter beside the Tiger Motors Lean Education Center poster, holding the IISE Lean Six Sigma & Data Science Conference sign",
      short: "Presenting it in Atlanta, 2022",
      caption: "Presenting the Tiger Motors poster at the IISE Lean Six Sigma & Data Science Conference, Atlanta, 2022",
      width: 1600,
      height: 720,
    },
  },
];

// Smaller items shown under the papers on the home page: posters and reports.
// Each opens its PDF in the in-page viewer.
export const researchMaterials = [
  {
    kind: "Poster",
    title: "Strategies for building an Operational Excellence program",
    meta: "Huntsville Research Symposium · 2025",
    href: "/research/ci-opex-poster-2025.pdf",
    image: "/research/ci-opex-poster-2025-480.webp",
    imageSet: "/research/ci-opex-poster-2025-480.webp 480w, /research/ci-opex-poster-2025-960.webp 960w",
    alt: "Poster: Strategies for Building an Operational Excellence Program",
  },
  {
    kind: "Technical report",
    title: "Building an Operational Excellence Program",
    meta: "ICAMS Technical Report 24-01 · 2024",
    href: "/research/ci-opex-technical-report-24-01.pdf",
    image: "/research/ci-opex-report-24-01-480.webp",
    imageSet: "/research/ci-opex-report-24-01-480.webp 480w, /research/ci-opex-report-24-01-960.webp 960w",
    alt: "Cover of ICAMS Technical Report 24-01",
  },
  {
    kind: "Poster",
    title: "Tiger Motors Lean Education Center: student-built, experimental lean learning",
    meta: "IISE Lean Six Sigma & Data Science Conference · 2022",
    href: "/research/iise-2022-poster.pdf",
    image: "/research/iise-2022-poster-480.webp",
    imageSet: "/research/iise-2022-poster-480.webp 480w, /research/iise-2022-poster-960.webp 960w",
    alt: "Poster: Tiger Motors Lean Education Center, Student Built – Experimental Lean Learning",
  },
];

// The CI-driven OpEx framework from the TQM Journal manuscript (Section 7, Figure 7),
// told in plain words for the scroll walkthrough at /research/opex-framework/.
// Theme scores: roundtable coding, 11 speakers, 0 absent / 1 mentioned / 2 central, max 22.
export const opexThemes: Record<string, { name: string; score: number }> = {
  T1: { name: "People-first culture", score: 20 },
  T2: { name: "Operator voice", score: 15 },
  T3: { name: "Daily management cadence", score: 7 },
  T4: { name: "KPI structure", score: 17 },
  T5: { name: "KPIs in dollars", score: 5 },
  T6: { name: "Tools without a system fail", score: 14 },
  T7: { name: "Sustainment", score: 17 },
  T8: { name: "Structured problem solving", score: 13 },
  T9: { name: "Training and capability", score: 14 },
  T10: { name: "Automation and digital tools", score: 9 },
  T11: { name: "Cross-plant standardization", score: 12 },
};

export const opexFramework = {
  evidence: [
    { value: "22", label: "systematic reviews, read side by side" },
    { value: "11", label: "industry voices from one roundtable" },
    { value: "11", label: "themes coded for depth" },
  ],
  phases: [
    {
      short: "Foundation",
      title: "Foundation building",
      lead: "Start with culture, not tools. Name the values, get leaders truly committed, and make standard work the floor that improvement stands on.",
      points: ["Define core values and make culture explicit before any tool", "Secure leadership commitment at every level", "Standardize as the base for improvement"],
      themes: ["T1", "T11"],
    },
    {
      short: "Engagement",
      title: "Employee engagement and involvement",
      lead: "The people closest to the work own the process and its improvements, with cross-functional teams bringing different views to each problem.",
      points: ["Empower employees to propose and make changes", "Cross-functional problem-solving teams", "Listen to the shop floor before designing solutions"],
      themes: ["T2"],
    },
    {
      short: "Process",
      title: "Process implementation",
      lead: "Bring in structured problem solving and tie the improvement strategy to KPIs, so every change is measured and, where possible, put in financial terms.",
      points: ["Root cause, 5 Whys and PDCA instead of ad hoc fixes", "Link strategy to KPIs and translate them into dollars", "A daily management cadence"],
      themes: ["T3", "T4", "T5", "T8"],
    },
    {
      short: "Sustainment",
      title: "Sustainability and continuous improvement",
      lead: "Design sustainment on purpose. It is where programs most often fail: they fade, depend on one person, or fight the incentives around them.",
      points: ["Guard against atrophy and personality-dependence", "Regular audits and reviews", "Reliable data and the skills to read it"],
      themes: ["T7", "T10"],
    },
    {
      short: "Leadership",
      title: "Leadership and change management",
      lead: "Keep leaders learning and bring every level into the change. Show progress and celebrate early wins so the momentum holds.",
      points: ["Continuous leadership development and self-assessment", "Engage all levels in change", "Communicate progress and recognize early wins"],
      themes: ["T6", "T9"],
    },
  ],
};

// Headline results for the home page research section (figures from the papers above).
export const researchProof = [
  { value: "80-86%", unit: "quiz scores", label: "up from 50-56% in the 5S and value stream mapping modules, 148 students (p < .001)" },
  { value: "20+", unit: "organizations", label: "have trained with the Tiger Motors platform, including Honda, GE Aerospace and Brose" },
  { value: "22", unit: "reviews", label: "systematic reviews on CI and OpEx compared with what plant leaders prioritize" },
  { value: "104", unit: "studies", label: "of Lean training analyzed for the seven wastes, from 9,048 records" },
];
