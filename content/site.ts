// All site copy lives here so it can be edited without touching components.
// Sources: resume + academic CV (Nov 2026), lab notes, tigermotorslean.com.

export const site = {
  name: "Diego Caputo",
  role: "Industrial & Systems Engineer",
  title: "PhD Student, Industrial & Systems Engineering",
  org: "Auburn University",
  location: "Auburn, Alabama",
  url: "https://diegocaputo.com",
  // Shown as the big quote in the hero. Replace with Diego's own words any time.
  headline: "Lean systems, taught on the floor and built with AI.",
  // one line under the name: what the AI half of the headline means in practice
  builds: "I build AI agents, computer-vision inspection and production software for real operations.",
  // Hero portrait: a cut-out headshot (transparent background, WebP or PNG,
  // about 900 x 1125) in /public, e.g. "/portrait.webp". Empty = placeholder.
  portrait: "",
  intro:
    "PhD student at Auburn University. I teach lean manufacturing, lead improvement projects and build AI tools for industrial engineering and websites.",
  focus: ["Lean manufacturing", "Six Sigma / DMAIC", "AI in industrial engineering", "Engineering education"],
  // Cloudflare Web Analytics site tag (public, it ships in the page HTML)
  cfAnalyticsToken: "65d6b6c92bab4c4ea35b1b1d99d177dc",
  links: {
    linkedin: "https://www.linkedin.com/in/diegorcaputo/",
    github: "https://github.com/diegocaputo9",
    orcid: "https://orcid.org/0009-0009-5492-0076",
    webofscience: "https://www.webofscience.com/wos/author/record/RNC-8438-2026",
    scholar: "", // TODO: Google Scholar profile URL (shows automatically once set)
    researchgate: "https://www.researchgate.net/profile/Diego-Caputo-3",
    email: "hello@diegocaputo.com", // Namecheap forwarder to his Gmail (Gmail itself stays private)
    resume: "/Diego-Caputo-Resume.pdf", // built from resume/resume.html (no phone, no Gmail)
  },
  // The Résumé button's chooser. Same facts in all three; only order and emphasis
  // change. Built from resume/resume-ai.html, resume-ops.html and cv-academic.html
  // (shared resume-base.css), printed to Letter PDFs. No phone, no Gmail.
  resumesUpdated: "Dec 2026",
  resumes: [
    { id: "ai", label: "AI & Software", note: "Résumé, 2 pages", href: "/Diego-Caputo-Resume-AI.pdf" },
    { id: "ops", label: "Operations & Lean", note: "Résumé, 2 pages", href: "/Diego-Caputo-Resume-Operations.pdf" },
    { id: "cv", label: "Academic CV", note: "Full CV, 3 pages", href: "/Diego-Caputo-CV.pdf" },
  ],
  // "Invite me to speak" / "Send me a message" forms: the chat Worker emails the
  // entries to Diego through Resend, Reply-To the visitor (chatbot/worker/src/invite.js)
  // the line under the hero buttons and the headline of /contact/
  lookingFor: "Looking for AI Engineering, Research, AI Product, Consulting and Lean Specialist roles",
  // the quieter line under it: website work, opens /contact/ with "Website project" chosen
  alsoOffer: "Also: websites for businesses and organizations, built like a process improvement. Let's talk",
  inviteEndpoint: "https://ask-diego.diegocaputo9.workers.dev/invite",
  // "Ask about Diego" chat (components/AskDiego.tsx, backend in chatbot/worker).
  // Empty string hides the chat.
  chatEndpoint: "https://ask-diego.diegocaputo9.workers.dev/chat",
  // "agent": plans, searches the site again, reads ORCID live and drafts emails
  // to Diego, in a ChatGPT-style window (components/AskDiego.tsx, worker /agent).
  // "classic": the earlier one-shot chat, exactly as it was (AskDiegoClassic.tsx,
  // worker /chat). Switching is this one line; git tag chatbot-v1 has the old site.
  chatMode: "agent" as "agent" | "classic",
};

// Shown in the hero. Official names checked Nov 2026: Auburn ISE graduate
// certificate (bulletin.auburn.edu) and Villanova's Lean Six Sigma Black Belt
// (villanova.edu professional studies).
export const credentials: {
  mark: string;
  kind: "green" | "black" | "cert" | "badge" | "msu";
  title: string;
  issuer: string;
  status?: string;
  href?: string;
  linkLabel?: string;
}[] = [
  {
    mark: "/work/villanova-v.svg",
    kind: "badge",
    title: "Lean Six Sigma Black Belt",
    issuer: "Villanova University",
    status: "Starts 2027",
  },
  {
    mark: "/work/michigan-state-logo.png",
    kind: "msu",
    title: "Apple Manufacturing Academy",
    issuer: "Michigan State University & Apple, Nov 2026",
    href: "/certificates/#manufacturing-academy",
    linkLabel: "Process Topics",
  },
  {
    mark: "/work/international-green-belt-badge.webp",
    kind: "badge",
    title: "International Lean Six Sigma Green Belt",
    issuer: "Auburn University & THWS, Germany 2026",
  },
  {
    mark: "/work/auburn-au-logo.png",
    kind: "badge",
    title: "Modeling and Data Analytics",
    issuer: "Graduate certificate, Auburn University, Aug 2025",
    href: "/certificates/auburn-modeling-and-data-analytics-certificate-2025.pdf",
  },
];

// Full credentials retain the Auburn Green Belt after the graduate certificate.
export const allCredentials = [
  ...credentials,
  {
    mark: "/work/auburn-green-belt-badge.webp",
    kind: "badge" as const,
    title: "Lean Six Sigma Green Belt",
    issuer: "Auburn University, Dec 2023",
    href: "/certificates/auburn-lean-six-sigma-green-belt-2023.pdf",
  },
];

// Completed course badges supplied by Diego; the original images remain unmodified.
export const manufacturingAcademy = [
  { title: "Automation", description: "Automation types, modular design and practical tools for smart manufacturing.", image: "/certificates/msu-apple-automation.png" },
  { title: "Lean Manufacturing", description: "Lean tools, data-driven improvement and reducing process waste.", image: "/certificates/msu-apple-lean-manufacturing.png" },
  { title: "Preventive Maintenance", description: "Equipment warning signs, maintenance tasks and preventive plans.", image: "/certificates/msu-apple-preventive-maintenance.png" },
];

// Anchor id for a role or project title, so other sections can link to it
// ("Engineer III, Processes" -> "engineer-iii-processes").
export const anchorId = (t: string) =>
  t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");

// How he works: his own positioning (Dec 2026), four steps, each backed by one
// result already on the site. Every figure links (quietly) to its source.
export const approach = {
  label: "How I work",
  headline:
    "A prepared industrial engineer: I bring the full IE toolkit, analyze your process and your system, and choose the model that fits, with people first.",
  headlineShort: "I bring the full IE toolkit, analyze your process and choose the model that fits, with people first.",
  steps: [
    {
      title: "Observe",
      short: "Walk the floor or a patient's path, map the flow, find where time goes.",
      text: "Start where the work happens, on a plant floor or along a clinic's patient path: walk the process with the people who run it, map the flow and find where time goes.",
      // the phrase in `text` (and in `short`, on the home strip) that links to its example
      link: { text: "a clinic's patient path", short: "a patient's path", href: "/ai/hts-audiology/" },
      tools: ["Gemba walks", "Value stream maps", "Process flow"],
      proof: { value: "50", unit: "operators", label: "led on a plant floor, checking in with each one at the gemba", href: "/experience/#production-supervisor" },
    },
    {
      title: "Measure",
      short: "Numbers people trust, where decisions get made.",
      text: "Turn the process into numbers people trust, then put them where decisions get made.",
      tools: ["OEE", "Power BI", "ETL pipelines"],
      proof: { value: "80-86%", unit: "quiz scores", label: "measured across 148 students, up from 50-56% (p < .001)", href: "/research/#tiger-motors-platform" },
    },
    {
      title: "Choose the model",
      short: "Lean, Six Sigma, constraints or AI: whatever fits.",
      text: "Pick the method the problem needs: Lean, Six Sigma, theory of constraints, or AI where it helps.",
      tools: ["Lean", "DMAIC", "Theory of constraints", "Heijunka & Kanban", "AI"],
      proof: { value: "5", unit: "phases", label: "culture-first CI framework built from 22 systematic reviews and plant leaders", href: "/research/opex-framework/" },
    },
    {
      title: "People first",
      short: "Train, standardize together, come back to sustain.",
      text: "Train the people who run it, write the standard with them, and come back to sustain it.",
      tools: ["5S", "Standard work", "Training", "Sustain audits"],
      proof: { value: "60-80", unit: "engineers", label: "trained in hands-on Lean labs every semester", href: "/experience/#graduate-teaching-assistant-lean-systems" },
    },
  ],
};

// Industries he has worked in, each with one result and a quiet link to where
// it is documented (news article, role, project or research). `icon` picks its
// line icon in components/Approach.tsx (INDUSTRY_ICONS).
export const industries = [
  { name: "Automotive", icon: "car", value: "55+", unit: "trained", text: "Honda Alabama Auto Plant engineers and managers trained in Lean in the Tiger Motors lab (2024, 2025).", href: "https://eng.auburn.edu/news/2025/05/honda-returns-to-auburn-for-lean-manufacturing-training.html" },
  { name: "Appliances", icon: "appliance", value: "+65%", unit: "defect detection", text: "Improved the defect identification rate on a BSH Bosch vacuum production line with a Six Sigma DMAIC project, Germany 2026.", href: "/work/#international-lean-six-sigma-green-belt-programs" },
  { name: "Food & beverage", icon: "food", value: "2", unit: "companies", text: "analyzed in a two-week program with the Germany 2026 cohort, closing with results at the Pax Bräu brewery.", href: "https://www.mainpost.de/rhoengrabfeld/kreuzberg/oberelsbach-prozess-turbo-in-oberelsbach-us-team-nimmt-pax-braeu-unter-die-lupe-und-findet-schnelle-loesungen-2-114220703" },
  { name: "Forest products", icon: "forest", value: "Kilns", unit: "bottleneck found", text: "Value stream mapped a partner sawmill from log arrival to the planer mill and found the dry kilns set the pace, for Auburn's Rural Partnership Institute.", href: "/work/#sawmill-process-diagnostics" },
  { name: "Electrical manufacturing", icon: "electrical", value: "+14%", unit: "production flow", text: "Found and relieved the bottleneck with theory of constraints and value stream mapping, leading about 50 operators.", href: "/experience/#production-supervisor" },
  { name: "Telecom", icon: "telecom", value: "12+→1", unit: "systems", text: "Helped design a new operational system on Netcracker at Claro for provisioning and maintaining B2C and B2B services, replacing 12+ separate systems.", href: "/experience/#engineer-iii-processes" },
  { name: "Banking & finance", icon: "bank", value: "1", unit: "week", text: "cut from every reporting cycle with reusable ETL pipelines and Power BI dashboards for a bank regulator.", href: "/experience/#data-specialist" },
  { name: "Engineering education", icon: "education", value: "20+", unit: "organizations", text: "trained with the Tiger Motors platform I built, including Honda, GE Aerospace and Brose.", href: "/work/tiger-motors/" },
];

// The two tracks shown as "doors" on the home page and as page headers.
export const tracks = {
  ai: {
    label: "AI",
    word: "AI",
    title: "AI & software for industrial engineering",
    intro:
      "Tools I build to see systems faster: vision inspection for assembly, digital Heijunka and Kanban, learning platforms and the assistant on this site.",
    numbers: [
      { value: "29/29", unit: "defects caught", label: "by the vision AOI in simulated tests, 0 false alarms", href: "#vision-aoi" },
      { value: "1st", unit: "place, INCOSE", label: "INCOSE Systems Showdown 2026 with ChapterCore", href: "https://eng.auburn.edu/news/2026/04/ise-grad-student-wins-systems-showdown-competition" },
      { value: "86→100", unit: "accessibility", label: "clinic website rebuild, Google Lighthouse on phones: old home page 86, new 100", href: "/ai/hts-audiology/#measure" },
    ],
    // "Live sites I built", under the doors on home and the /ai header. No href = this site.
    // TODO after the clinic launch: point htsaudiology.com at https://htsaudiology.com
    // (it links to the case study while the domain still serves the old WordPress site).
    sites: [
      { label: "diegocaputo.com", note: "this site" },
      { label: "htsaudiology.com", note: "clinic, launching 2027", href: "/ai/hts-audiology/" },
      { label: "tigermotorslean.com", note: "online Lean course", href: "https://tigermotorslean.com" },
      { label: "Centro Dermatológico", note: "clinic, Santo Domingo", href: "https://diegocaputo9.github.io/DermaWebsite/" },
    ],
  },
  ops: {
    label: "Operations",
    word: "OPS",
    title: "Operations, Lean and Six Sigma",
    intro:
      "I study the process on the floor, measure it, choose the model that fits and train the people who run it: Six Sigma projects, process diagnostics and lab operations.",
    numbers: [
      { value: "+65%", unit: "defect detection", label: "BSH Bosch vacuum line, Six Sigma DMAIC", href: "/teaching/#international-lean-six-sigma-green-belt-programs" },
      { value: "+14%", unit: "production flow", label: "bottleneck relieved at IE Industrial Electric", href: "/experience/#production-supervisor" },
      { value: "12+→1", unit: "systems", label: "replaced by one operational system at Claro", href: "/experience/#engineer-iii-processes" },
    ],
  },
  teach: {
    label: "Teaching",
    word: "TEACH",
    title: "Teaching Lean, on the floor and abroad",
    intro:
      "Hands-on Lean labs every semester, Lean Six Sigma Green Belt programs in three countries, industry training for Honda and senior design teams I advise.",
    numbers: [
      { value: "60-80", unit: "engineers", door: "engineers per semester", label: "trained in hands-on Lean labs every semester", href: "/experience/#graduate-teaching-assistant-lean-systems" },
      { value: "55+", unit: "trained", door: "industry engineers trained", label: "Honda engineers and managers in the Tiger Motors lab", href: "https://eng.auburn.edu/news/2025/05/honda-returns-to-auburn-for-lean-manufacturing-training.html" },
      { value: "3", unit: "countries", label: "Green Belt programs: USA, Germany, Spain", href: "#international-lean-six-sigma-green-belt-programs" },
    ],
  },
};

// Lego Inspector: automated optical inspection (AOI) prototype for the Lego
// lab, Dec 2026. Only measured figures: the simulated defect test in its
// README (tests/limits_test.py) and the real inspection log (12 inspections
// of kit 30709, 138-231 ms each). No real-photo accuracy has been labeled yet.
export const legoInspector = {
  title: "Vision AOI for manual assembly",
  kind: "Computer vision · Quality inspection",
  year: "Dec 2026",
  summary:
    "Open-source automated optical inspection for manual assembly, built to deploy in any industry. An iPhone camera and OpenCV check every step of a build: is each part there, in the right place, turned the right way and the right color? I teach it a step with one golden photo, and it explains what went wrong instead of just saying fail.",
  numbers: [
    { value: "29/29", unit: "defects caught", label: "missing, shifted one stud, wrong color and turned parts, in simulated tests" },
    { value: "0", unit: "false alarms", label: "on good builds in the same tests" },
    { value: "<0.25", unit: "s / check", label: "per inspection on real photos (12 runs, 138-231 ms)" },
    { value: "5", unit: "failure types", label: "diagnosed: missing, moved, turned, wrong color, wrong part" },
  ],
  points: [
    "Deployable in any industry: teach any product with a start photo and a golden photo; nothing in the code is tied to one set",
    "Open source: the code is being published on GitHub",
    "Hands-free mode: checks the build once it sits still, then shows PASS or FAIL with a sound",
    "Every inspection logged to CSV with pieces right and what was wrong, ready for yield and Pareto charts",
    "Good/bad labels saved with every photo to train a machine learning model later",
    "Runs on a Mac with an iPhone camera and a printed mat: no cloud, no account, no cost",
  ],
  limits: "Can't see a part raised by one plate from above; a second, angled camera is planned. Real-photo accuracy is being labeled now.",
  stack: ["Python", "OpenCV", "Flask", "Swift", "SQLite", "iPhone Continuity Camera"],
  next: "Goes into the Lego lab in 2027.",
};

// Real figures from resume, CV and notes.
export const stats = [
  { value: "10+", unit: "years", label: "across engineering, data and instruction" },
  { value: "60-80", unit: "students", label: "taught per semester in Lean Systems" },
  { value: "170→230", unit: "members", label: "SME chapter growth as president" },
  { value: "3", unit: "countries", label: "with Lean Six Sigma programs: USA, Germany, Spain" },
];

// "Teaching & speaking" band under the stats. Originals live in /Photos (gitignored).
export const speaking = {
  title: "Teaching & speaking",
  lede: "In Auburn's Lean Systems course I run every lab and give lectures each semester for 60 to 80 engineers, and I present research and products to academic and industry audiences.",
  ledeShort: "I run the labs and lecture in Auburn's Lean Systems course for 60 to 80 engineers a semester, and present to academic and industry audiences.",
  cta: { label: "Invite me to speak" },
  // interactive 3D lesson (components/FlowLab.tsx): the classic one-piece flow exercise
  lesson: {
    title: "A lean lesson you can run",
    teaser: "One-piece flow against batches, in 3D",
    text: "Ten parts, three stations, one minute per step. The two lines differ in one thing only: how many parts move at a time. Watch when the first part comes out, and when the whole order is done.",
    tags: ["One-piece flow", "Batch and queue", "Lead time", "Work in process"],
  },
  photos: [
    {
      name: "lean-lecture",
      width: 2000,
      height: 1125,
      position: "50% 55%",
      alt: "Diego Caputo lecturing on the 7 wastes of lean in an Auburn lecture hall",
      kicker: "Teaching",
      title: "Lean Systems lecture: the 7 wastes",
      meta: "Auburn University, INSY 5800/6800",
    },
    {
      name: "systems-showdown",
      width: 2000,
      height: 1333,
      position: "44% 40%",
      alt: "Diego Caputo presenting ChapterCore at the INCOSE Systems Showdown",
      kicker: "Speaking",
      title: "ChapterCore pitch, INCOSE Systems Showdown",
      meta: "First place, 2026",
    },
  ],
};

export const featured = {
  title: "Tiger Motors Lean Education Center",
  kind: "Featured project",
  role: "Lead Platform Developer",
  grant: "$400K NSF grant", // award 2417082: $399,694 estimated total (api.nsf.gov)
  href: "https://tigermotorslean.com",
  image: "/work/tiger-motors-1456.webp",
  imageSet: "/work/tiger-motors-800.webp 800w, /work/tiger-motors-1456.webp 1456w",
  // one exact 28.068 s cycle of the site's hero animation, recorded frame by frame
  video: "/work/tiger-motors-loop.mp4", // 1200 px, 2.9 MB, lazy-loaded
  summary:
    "An immersive digital learning environment for Auburn's 4,000 sq ft Integrated Manufacturing Facility, a lab that simulates high-volume automotive production.",
  short: "Immersive online training built around Auburn's 4,000 sq ft automotive lean lab.",
  points: [
    "Designed and developed the platform end to end, from the site to the learning modules",
    "360° tours of the lab and of students running the production system",
    "Learning modules organized around the Lean House, with a completion certificate",
    "Funded by a $400,000 NSF IUSE: EDU grant (DUE-2417082)",
    "Used by industry and academic partners such as Honda, GE Aerospace and Brose",
  ],
  // platform numbers under the picture; update by hand (asOf). "live" ticks up
  // to the value when it scrolls in, flashing green on each step, and stops there
  stats: [
    { value: 112, label: "learner accounts", live: true },
    { value: 12, label: "certificates issued" },
    { value: 4, label: "countries" },
  ],
  statsAsOf: "Dec 2026",
};

// A photo or figure opened in the full-screen viewer (components/Gallery).
export type GalleryItem = {
  thumb: string; // small file shown on the card
  thumbSet?: string; // responsive variants of the thumb (hero only)
  src: string; // full-size file, loaded only when the viewer opens
  alt: string;
  caption: string;
  short?: string; // label under a strip thumbnail
  position?: string; // object-position for cropped thumbnails
  width: number;
  height: number;
};

export type Project = {
  title: string;
  kind: string;
  summary: string;
  year: string;
  short?: string; // phone wording on the home page
  size: "lg" | "md";
  visual: "plant" | "germany" | "ai" | "asrs" | "standard" | "app";
  track: "ai" | "ops" | "teach"; // which page lists it: /ai, /operations or /teaching
  photo?: GalleryItem & { credit: string }; // fills the card's visual slot
  collage?: GalleryItem[]; // up to four photos that take turns growing to fill the visual slot
  photoMore?: GalleryItem[]; // further photos: the slot crossfades through them (same 3:2 shape)
  video?: { src: string; poster: string; label: string; credit: string }; // looping screen recording in the visual slot
  gallery?: { label: string; items: GalleryItem[]; wide?: boolean }; // thumbnails under the text (wide: one full-width figure)
  image?: {
    src: string;
    srcSet: string;
    alt: string;
    credit: string;
    width: number;
    height: number;
    // whole page, opened from the thumbnail; preview loads first, src only on demand
    full: { preview: string; src: string; alt: string; width: number; height: number };
  };
  badge?: { src: string; alt: string };
  // shares the grid cell of the project before it: on wider screens both cards
  // stack in that cell, picture beside text, so the grid keeps its rhythm
  stack?: boolean;
  report?: { href: string; label: string; meta: string }; // a same-origin PDF (opens in the site's PDF viewer)
  press?: { outlet: string; title: string; date: string; href: string };
  caseStudy?: string; // its /ai project page: the card shows the short text and a link
  // big accent figures centered in the card's free space; the first always shows,
  // the others only where the space is wide enough. Measured or factual only (no targets).
  kpis?: { value: string; unit: string }[];
};

export const projects: Project[] = [
  {
    title: "International Lean Six Sigma Green Belt programs",
    track: "teach",
    kind: "Program Director",
    year: "Ongoing",
    summary:
      "Green Belt programs in the United States, Germany and Spain: instruction, industry partnerships and student DMAIC projects, including a vacuum production line at BSH Bosch where the defect identification rate improved by 65%. Germany 2026 graduates earned the International Lean Six Sigma Green Belt, issued by Auburn and THWS. 2027: Italy, Germany and Spain with new partner companies.",
    short: "Green Belt programs in the US, Germany and Spain, with DMAIC projects at partners such as BSH Bosch.",
    size: "lg",
    visual: "germany",
    image: {
      src: "/work/germany-2026-mainpost-1280.webp",
      srcSet: "/work/germany-2026-mainpost-640.webp 640w, /work/germany-2026-mainpost-1280.webp 1280w",
      alt: "Newspaper clipping from the Rhön- und Saalepost: the Auburn Germany 2026 cohort in front of the Pax Bräu brewery in Oberelsbach",
      credit: "Rhön- und Saalepost, 11 June 2026. Photo: Markus Büttner",
      width: 1280,
      height: 513,
      full: {
        preview: "/work/germany-2026-newspaper-720.webp",
        src: "/work/germany-2026-newspaper-3000.webp",
        alt: "Front page of the Rhön- und Saalepost, 11 June 2026, with the article “Prozess-Turbo in einer kleinen Brauerei” about the Auburn cohort",
        width: 3000,
        height: 4000,
      },
    },
    badge: {
      src: "/work/international-green-belt-badge.webp",
      alt: "International Lean Six Sigma Green Belt badge, issued by Auburn University and THWS",
    },
    press: {
      outlet: "Main-Post",
      title: "Prozess-Turbo durch US-Team: Für Pax Bräu in Oberelsbach werden schnelle Lösungen gefunden",
      date: "June 2026",
      href: "https://www.mainpost.de/rhoengrabfeld/kreuzberg/oberelsbach-prozess-turbo-in-oberelsbach-us-team-nimmt-pax-braeu-unter-die-lupe-und-findet-schnelle-loesungen-2-114220703",
    },
  },
  {
    title: "BSH Bosch vacuum line: Six Sigma project",
    kpis: [{ value: "+65%", unit: "defect identification rate" }],
    track: "ops",
    kind: "Six Sigma project, Germany",
    year: "Summer 2026",
    summary:
      "Supervised a Green Belt team's DMAIC project on a BSH Bosch vacuum production line: mapped the injection molding process, measured the baseline and ran a Pareto of defect categories. The defect identification rate improved by 65%, and the team left the plant with an action plan to implement.",
    short: "DMAIC project on a BSH Bosch vacuum line in Germany: defect identification up 65%.",
    size: "md",
    visual: "germany",
    photo: {
      thumb: "/work/bosch/team-thumb.webp",
      src: "/work/bosch/team.webp",
      alt: "Diego Caputo and Auburn Green Belt students in safety vests on the BSH Bosch injection molding floor",
      caption: "The project team on the BSH Bosch production floor, Germany 2026",
      credit: "BSH Bosch, Germany, Summer 2026",
      width: 1024,
      height: 768,
    },
    // From the team's Define/Measure report (Summer 2026). The Define storyboard is
    // left out on purpose: it shows BSH cost-per-defect, volumes and an ERP screen.
    gallery: {
      label: "Define & Measure",
      items: [
        {
          thumb: "/work/bosch/measure-thumb.webp",
          src: "/work/bosch/measure.webp",
          alt: "Measure phase storyboard: key metrics, baseline findings, defect category breakdown and current state process map",
          caption: "Measure storyboard: key metrics, baseline findings and current state",
          short: "Measure storyboard",
          width: 2048,
          height: 1152,
        },
        {
          thumb: "/work/bosch/process-map-thumb.webp",
          src: "/work/bosch/process-map.webp",
          alt: "Current state process map of the injection molding line, from material prep through startup validation to good output and regrind",
          caption: "Current state process map of the injection molding line",
          short: "Process map",
          width: 938,
          height: 1330,
        },
        {
          thumb: "/work/bosch/pareto-thumb.webp",
          src: "/work/bosch/pareto.webp",
          alt: "Pareto chart of defect categories, with potential streak-related defects highlighted in red",
          caption: "Pareto of defect categories, streak-related defects highlighted",
          short: "Defect Pareto",
          width: 810,
          height: 899,
        },
      ],
    },
  },
  {
    title: "Sawmill process diagnostics",
    kpis: [{ value: "Kilns", unit: "bottleneck found" }, { value: "8", unit: "process steps mapped" }, { value: "23.4 s", unit: "merchandizer cycle time" }],
    track: "ops",
    kind: "AURPI research",
    year: "Ongoing",
    summary:
      "Mapped and assessed continuous process manufacturing, including sawmill operations, to find improvement opportunities for Auburn's Rural Partnership Institute.",
    size: "md",
    visual: "plant",
    photo: {
      thumb: "/work/sawmill/log-yard-800.webp",
      thumbSet: "/work/sawmill/log-yard-800.webp 800w, /work/sawmill/log-yard-1200.webp 1200w",
      src: "/work/sawmill/log-yard-1200.webp",
      alt: "Aerial view of a sawmill: the log yard with stacked logs and a loader, conveyors, the mill buildings and a rail line",
      caption: "The sawmill and its log yard, where the process flow starts",
      credit: "Partner sawmill: aerial view and site visit",
      width: 1200,
      height: 799,
    },
    photoMore: [
      {
        thumb: "/work/sawmill/mill-visit-800.webp",
        thumbSet: "/work/sawmill/mill-visit-800.webp 800w, /work/sawmill/mill-visit-1200.webp 1200w",
        src: "/work/sawmill/mill-visit-2000.webp",
        alt: "Diego Caputo and two AURPI team members in hard hats and safety vests at the sawmill's entrance sign",
        caption: "Site visit at the partner sawmill with the AURPI team",
        width: 2000,
        height: 1125,
      },
    ],
    gallery: {
      label: "Process flow for the VSM",
      wide: true,
      items: [
        {
          thumb: "/work/sawmill/process-flow.webp",
          src: "/work/sawmill/process-flow.webp",
          alt: "Process flow chart in eight steps: log arrival, stem deck and debarker, merchandizer (cycle time 23.4 s per stem), chip and saw line (2.6 s per log), vertical saw and board edging, sorter and stacker, dry kilns (marked as the step that sets the pace) and planer mill",
          caption: "Process flow for the value stream map: eight steps from log arrival to the planer mill; the dry kilns set the pace",
          short: "Eight steps from log arrival to the planer mill. The dry kilns set the pace.",
          width: 1333,
          height: 261,
        },
      ],
    },
  },
  {
    title: "Retrieval-augmented AI agent: the assistant on this site",
    track: "ai",
    kind: "AI agent",
    caseStudy: "/ai/ai-agent/",
    kpis: [{ value: "LLM", unit: "retrieval-augmented" }, { value: "61", unit: "knowledge chunks" }, { value: "47", unit: "gaps filled" }],
    year: "2026",
    summary:
      "The assistant in the corner of every page, built and run end to end: a Cloudflare Worker on Workers AI that answers from a knowledge base rebuilt on every GitHub deploy, and works as an agent with tools (site search, my live ORCID record, an email draft to me). Unanswered questions go to a D1 database and a weekly Resend email, and my answers go back into what it knows.",
    short: "BM25 retrieval over 61 knowledge chunks, tool calling on an open Gemma model, streamed from a Cloudflare Worker, with a D1 log that fills its gaps.",
    size: "md",
    visual: "ai",
    photo: {
      thumb: "/work/assistant-agent-1200.webp",
      thumbSet: "/work/assistant-agent-1200.webp 1200w, /work/assistant-agent.webp 2400w",
      src: "/work/assistant-agent.webp",
      alt: "Two views of the Ask about Diego chat: a visitor asks what papers Diego has published, the assistant checks his ORCID record, then answers with his manuscripts and their venues",
      caption: "Ask about Diego: it checks the live ORCID record, then answers",
      credit: "Ask about Diego: a real answer, after checking the live ORCID record",
      width: 2400,
      height: 1600,
    },
  },
  {
    title: "Digital Heijunka & Kanban production control",
    track: "ai",
    kind: "Production control software",
    caseStudy: "/ai/digital-kanban/",
    kpis: [{ value: "47/47", unit: "demand mixes verified" }, { value: "19", unit: "test suites" }, { value: "8", unit: "station and instructor views" }],
    year: "Ongoing",
    summary:
      "A digital Heijunka and Kanban system for the Tiger Motors lab: the heijunka box releases the build mix from customer demand, station tablets show what to build against takt, and a live OEE board tracks the run. Plus websites, data utilities and Lean templates in Python and R, built with AI-assisted development.",
    short: "Leveled releases, pull signals between stations and live OEE for a mixed-model line, with a paper-kanban OCAP for when the system goes down.",
    size: "md",
    visual: "ai",
    video: {
      src: "/work/kanban/heijunka-kanban-loop.mp4",
      poster: "/work/kanban/heijunka-kanban-poster.webp",
      label: "Screen recording of the Tiger Motors Digital Heijunka and Kanban system: the instructor starts a run, the heijunka board releases a batch, station screens show which model to build against takt, and the live OEE board fills in",
      credit: "Digital Heijunka & Kanban for the Tiger Motors lab: heijunka release, station screens, live OEE",
    },
  },
  {
    title: "Clinic value stream: Hearing & Tinnitus Solutions",
    track: "ai",
    kind: "Web platform · healthcare",
    caseStudy: "/ai/hts-audiology/",
    kpis: [{ value: "86→100", unit: "accessibility" }, { value: "0", unit: "patient data stored" }, { value: "2", unit: "languages" }],
    year: "2026",
    summary:
      "A DMAIC project for Dr. Robert Melton's audiology practice in Pagosa Springs, Colorado: I mapped a new patient's path from a Google search to a booked visit, measured the old website, and rebuilt it to remove the waste at each step. Fast pages on a phone signal, Call and Book always in thumb reach, readable text for older patients, full English and Spanish, and no patient data stored. At htsaudiology.com, with a control plan checked 30 and 90 days after launch.",
    short: "Value stream mapped a clinic's path from search to booked visit and rebuilt its website around it: fast, bilingual, accessible, no patient data stored.",
    size: "md",
    visual: "ai",
    photo: {
      thumb: "/work/hts/hts-site-1200.webp",
      thumbSet: "/work/hts/hts-site-1200.webp 1200w, /work/hts/hts-site-2400.webp 2400w",
      src: "/work/hts/hts-site-2400.webp",
      alt: "The Hearing & Tinnitus Solutions website on a computer, with the headline Life sounds better connected, and on a phone, with Dr. Robert Melton's portrait and the Call us and Book a visit bar",
      caption: "Hearing & Tinnitus Solutions: the rebuilt clinic website on a computer and a phone",
      credit: "Hearing & Tinnitus Solutions, htsaudiology.com: computer and phone",
      width: 2400,
      height: 1600,
    },
  },
  {
    title: "Senior design advising",
    track: "teach",
    kind: "Capstone projects",
    year: "Spring 2026",
    summary:
      "Advised teams optimizing ASRS material handling routes, and building standard work, validation against customer demand and barcode integration for a manufacturing cell.",
    size: "lg",
    visual: "asrs",
    collage: [
      {
        thumb: "/work/senior-design/oee-board-800.webp",
        thumbSet: "/work/senior-design/oee-board-800.webp 800w, /work/senior-design/oee-board-2000.webp 2000w",
        src: "/work/senior-design/oee-board-2000.webp",
        alt: "Diego Caputo explaining the live OEE board to an industry group in safety vests in the Tiger Motors lab",
        caption: "Explaining the live OEE board in the Tiger Motors lab",
        width: 2000,
        height: 1333,
        position: "50% 40%",
      },
      {
        thumb: "/work/senior-design/lab-tour-2024-800.webp",
        thumbSet: "/work/senior-design/lab-tour-2024-800.webp 800w, /work/senior-design/lab-tour-2024-2000.webp 2000w",
        src: "/work/senior-design/lab-tour-2024-2000.webp",
        alt: "Diego Caputo leading an industry training group through the Tiger Motors lab",
        caption: "Honda training in the Tiger Motors lab, 2024",
        width: 1423,
        height: 2000,
        position: "50% 45%",
      },
      {
        thumb: "/work/senior-design/industry-line-800.webp",
        thumbSet: "/work/senior-design/industry-line-800.webp 800w, /work/senior-design/industry-line-2000.webp 2000w",
        src: "/work/senior-design/industry-line-2000.webp",
        alt: "Diego Caputo addressing an industry training group beside the assembly line",
        caption: "Industry training on the Tiger Motors line, 2025",
        width: 1500,
        height: 2000,
        position: "50% 55%",
      },
      {
        thumb: "/work/senior-design/line-walk-800.webp",
        thumbSet: "/work/senior-design/line-walk-800.webp 800w, /work/senior-design/line-walk-2000.webp 2000w",
        src: "/work/senior-design/line-walk-2000.webp",
        alt: "Diego Caputo pointing out a station on the assembly line to an industry visitor",
        caption: "Walking an industry team through the line, 2025",
        width: 2000,
        height: 1125,
        position: "45% 50%",
      },
    ],
  },
  {
    title: "Lab standard work system",
    kpis: [{ value: "60-80", unit: "engineers a semester run the labs" }],
    track: "ops",
    kind: "Lean lab operations",
    year: "Ongoing",
    summary:
      "Built a centralized, standardized library of run instructions for every lab, the foundation of TA standard work. Supervised contractors installing the new lab floor.",
    size: "md",
    visual: "standard",
  },
  {
    // shares the Lab standard work grid cell (stack), so the section keeps its length
    title: "SimCar Lab partnership, THWS Germany",
    track: "teach",
    kind: "International lab advising",
    year: "Summer 2025",
    summary:
      "At THWS Schweinfurt, advised the SimCar logistics lab, a LEGO assembly line like Tiger Motors: rolled out 5S with a sustain audit, taught a 5S lecture, advised senior design (bachelor thesis) teams and presented early results of the NSF-funded research.",
    short: "Advised THWS's SimCar Lab in Germany: a 5S rollout, a 5S lecture, senior design advising and early NSF results.",
    size: "md",
    visual: "germany",
    stack: true,
    report: { href: "/work/thws/thws-simcar-lab-report-2025.pdf", label: "Read the visit report", meta: "PDF, 10 pages" },
    photo: {
      thumb: "/work/thws/lab-visit-800.webp",
      thumbSet: "/work/thws/lab-visit-800.webp 800w, /work/thws/lab-visit-2000.webp 2000w",
      src: "/work/thws/lab-visit-2000.webp",
      alt: "Diego Caputo talking with visiting professors beside the SimCar assembly line at THWS Schweinfurt",
      caption: "Showing International Teaching Week visitors the SimCar Lab, THWS Schweinfurt",
      credit: "THWS Schweinfurt, May 2025",
      width: 2000,
      height: 2667,
      position: "70% 45%",
    },
    photoMore: [
      {
        thumb: "/work/thws/on-the-line-800.webp",
        thumbSet: "/work/thws/on-the-line-800.webp 800w, /work/thws/on-the-line-2000.webp 2000w",
        src: "/work/thws/on-the-line-2000.webp",
        alt: "Diego Caputo working beside a THWS student at a station on the SimCar assembly line",
        caption: "On the SimCar line with a THWS student",
        width: 2000,
        height: 2667,
        position: "35% 45%",
      },
      {
        thumb: "/work/thws/floor-marking-800.webp",
        thumbSet: "/work/thws/floor-marking-800.webp 800w, /work/thws/floor-marking-2000.webp 2000w",
        src: "/work/thws/floor-marking-2000.webp",
        alt: "Diego Caputo kneeling to tape the home position of a parts rack on the SimCar Lab floor",
        caption: "Set in order: taping each rack's home position",
        width: 2000,
        height: 2667,
        position: "60% 60%",
      },
      {
        thumb: "/work/thws/lecture-800.webp",
        thumbSet: "/work/thws/lecture-800.webp 800w, /work/thws/lecture-2000.webp 2000w",
        src: "/work/thws/lecture-2000.webp",
        alt: "A THWS lecture hall: students facing a presenter beside a slide about Auburn's Tiger Motors Lean Education Center",
        caption: "Presenting Auburn's Tiger Motors Lean Education Center to THWS students",
        width: 2000,
        height: 1126,
        position: "58% 50%",
      },
      {
        thumb: "/work/thws/wurzburg-group-800.webp",
        thumbSet: "/work/thws/wurzburg-group-800.webp 800w, /work/thws/wurzburg-group-2000.webp 1600w",
        src: "/work/thws/wurzburg-group-2000.webp",
        alt: "The International Teaching Week group on the Main riverbank in Würzburg, with the Marienberg Fortress behind them",
        caption: "International Teaching Week group in Würzburg",
        width: 1600,
        height: 1200,
        position: "50% 55%",
      },
      {
        thumb: "/work/thws/project-presentations-800.webp",
        thumbSet: "/work/thws/project-presentations-800.webp 800w, /work/thws/project-presentations-2000.webp 2000w",
        src: "/work/thws/project-presentations-2000.webp",
        alt: "Students around a table in the SimCar Lab watching a project presentation",
        caption: "Project presentations in the SimCar Lab",
        width: 2000,
        height: 1500,
      },
      {
        thumb: "/work/thws/5s-board-800.webp",
        thumbSet: "/work/thws/5s-board-800.webp 800w, /work/thws/5s-board-2000.webp 2000w",
        src: "/work/thws/5s-board-2000.webp",
        alt: "A SimCar Lab team member posting the new 5S board and checklist on the lab wall",
        caption: "Sustain: posting the 5S board and end-of-session checklist",
        width: 2000,
        height: 2667,
        position: "55% 45%",
      },
      {
        thumb: "/work/thws/lab-before-800.webp",
        thumbSet: "/work/thws/lab-before-800.webp 800w, /work/thws/lab-before-2000.webp 2000w",
        src: "/work/thws/lab-before-2000.webp",
        alt: "The SimCar Lab before 5S: open shelving with boxes and bins along the room",
        caption: "The SimCar Lab before the 5S rollout",
        width: 2000,
        height: 1500,
      },
    ],
  },
  {
    title: "ChapterCore: operations platform for student organizations",
    track: "ai",
    kind: "Systems engineering · INCOSE Systems Showdown, 1st place",
    caseStudy: "/ai/chaptercore/",
    kpis: [{ value: "1st", unit: "place, INCOSE" }, { value: "$1K", unit: "prize" }],
    year: "2026",
    summary:
      "A centralized management platform for student organizations: communication, records and leadership handovers in one app, with attendance-based points that reward engagement. First place out of Auburn's student teams.",
    short: "Stakeholder analysis, an OV-1, use cases and a V-model validation plan, with a working prototype. First place out of Auburn's student teams.",
    size: "md",
    visual: "app",
    photo: {
      thumb: "/work/chaptercore-showdown-800.webp",
      thumbSet: "/work/chaptercore-showdown-800.webp 800w, /work/chaptercore-showdown-1600.webp 1600w",
      src: "/work/chaptercore-showdown-2400.webp",
      alt: "Diego Caputo presenting ChapterCore at the INCOSE Systems Showdown",
      caption: "Presenting ChapterCore at the INCOSE Systems Showdown, 23 March 2026",
      credit: "INCOSE Systems Showdown, 23 March 2026",
      width: 2400,
      height: 1600,
    },
    photoMore: [
      {
        thumb: "/work/chaptercore-showdown-wide-800.webp",
        thumbSet: "/work/chaptercore-showdown-wide-800.webp 800w, /work/chaptercore-showdown-wide-1600.webp 1600w",
        src: "/work/chaptercore-showdown-wide-2400.webp",
        alt: "Diego Caputo presenting ChapterCore to the judges and audience at the INCOSE Systems Showdown",
        caption: "Presenting ChapterCore to the judges, INCOSE Systems Showdown",
        width: 2400,
        height: 1600,
      },
      {
        thumb: "/work/chaptercore-showdown-duo-800.webp",
        thumbSet: "/work/chaptercore-showdown-duo-800.webp 800w, /work/chaptercore-showdown-duo-1600.webp 1600w",
        src: "/work/chaptercore-showdown-duo-2400.webp",
        alt: "Diego Caputo with a fellow participant at the Samuel Ginn College of Engineering backdrop",
        caption: "At the INCOSE Systems Showdown, Samuel Ginn College of Engineering",
        width: 2400,
        height: 1600,
      },
      {
        thumb: "/work/chaptercore-showdown-teams-800.webp",
        thumbSet: "/work/chaptercore-showdown-teams-800.webp 800w, /work/chaptercore-showdown-teams-1600.webp 1600w",
        src: "/work/chaptercore-showdown-teams-2400.webp",
        alt: "Participants of the 2026 INCOSE Systems Showdown at Auburn",
        caption: "Participants, 2026 INCOSE Systems Showdown",
        width: 2400,
        height: 1600,
      },
      {
        thumb: "/work/chaptercore-showdown-check-800.webp",
        thumbSet: "/work/chaptercore-showdown-check-800.webp 800w, /work/chaptercore-showdown-check-1600.webp 1600w",
        src: "/work/chaptercore-showdown-check-2400.webp",
        alt: "Diego Caputo holding the first-place check for the INCOSE Systems Showdown",
        caption: "First place, INCOSE Systems Showdown 2026",
        width: 2400,
        height: 1600,
      },
      {
        thumb: "/work/chaptercore-showdown-faculty-800.webp",
        thumbSet: "/work/chaptercore-showdown-faculty-800.webp 800w",
        src: "/work/chaptercore-showdown-faculty-800.webp",
        alt: "Diego Caputo receiving the first-place check at the INCOSE Systems Showdown",
        caption: "Receiving the first-place check",
        width: 800,
        height: 533,
      },
    ],
  },
];

export type Role = {
  role: string;
  org: string;
  place: string;
  period: string;
  points: string[];
  // ISO 3166 codes, rendered as flag chips under the points
  countries?: { code: "DE" | "ES" | "US"; name: string }[];
  certificate?: CertRef; // quiet link under the points
  // Longer account shown when the role's "+" is opened.
  // DRAFT written from the résumé and site notes (Nov 2026); Diego will replace it.
  details?: string[];
  log?: RoleLog; // quiet "full log" link at the end of the details, opens a pop-up
  logo?: Logo; // employer logo, shown in a white tile to the right of the role
  trained?: Logo[]; // organizations trained in the lab, small tiles inside the details
};

// A logo file in public/logos with its width/height ratio (used to size every logo to the same visual weight).
export type Logo = { name: string; src: string; ar: number };

// A running record kept for one role, newest term first.
// Keep adding to it: Diego's own notes, anything found on the site, new work.
export type RoleLog = { label: string; title: string; intro: string; terms: { term: string; items: string[] }[] };

// A certificate PDF in public/certificates, linked (not displayed) where it's relevant.
export type CertRef = { label: string; href: string };

export const experience: Role[] = [
  {
    role: "Graduate Research Assistant",
    logo: { name: "Auburn University", src: "/logos/work/auburn.webp", ar: 1.135 },
    org: "Auburn University",
    place: "Auburn, AL",
    period: "2022 - Present",
    points: [
      "Immersive 360° training modules for an NSF-funded digital manufacturing education project",
      "Process mapping and assessment of sawmills for the Rural Partnership Institute",
      "Systematic literature reviews for dissertation and journal manuscripts",
    ],
    certificate: {
      label: "CITI Responsible Conduct of Research, 2026",
      href: "/certificates/citi-responsible-conduct-of-research-2026.pdf",
    },
    details: [
      "I'm the lead developer of the Tiger Motors Lean Education Center, the NSF-funded (DUE-2417082) learning platform for Auburn's Integrated Manufacturing Facility. I designed and built the site, the 360° lab tours, the Lean House learning modules and the completion certificate.",
      "For the Auburn University Rural Partnership Institute, I map and assess process manufacturing operations such as sawmills and identify where they can improve.",
      "I also run systematic literature reviews for my dissertation and journal manuscripts, and build websites, analytics utilities and teaching tools with AI-assisted development.",
    ],
  },
  {
    role: "Graduate Teaching Assistant, Lean Systems",
    logo: { name: "Auburn University, Samuel Ginn College of Engineering", src: "/logos/work/auburn-engineering.webp", ar: 1.232 },
    org: "Auburn University (INSY 5800/6800)",
    place: "Auburn, AL",
    period: "2022 - Present",
    points: [
      "Lab lead for 5S, Kaizen and manufacturing cell labs; production run pre/post discussions",
      "Lectures and simulations on 5S, Kanban, JIT, SMED, Heijunka, A3 and the 7 wastes",
      "Kaizen advising that helped student projects raise OEE to target",
    ],
    details: [
      "I run every lab in Lean Systems for 60 to 80 engineers each semester, plus summer project cohorts of about 20, in Auburn's 4,000 sq ft Integrated Manufacturing Facility.",
      "In each lab, students run the production line, we discuss the results, they apply a lean tool such as 5S, Kanban or SMED, and then run it again to measure the change.",
      "I also give a couple of lectures each semester, evaluate student work against technical criteria and advise the Kaizen projects.",
      "I also lead industry training in the lab: companies send their engineers and management teams to learn lean principles hands-on, running the line, improving it and running it again.",
    ],
    trained: [
      { name: "Honda", src: "/logos/trained/honda.svg", ar: 1.033 },
      { name: "GE Aerospace", src: "/logos/trained/ge-aerospace.svg", ar: 4.247 },
      { name: "Brose", src: "/logos/trained/brose.svg", ar: 2.837 },
      { name: "Hartzell Aviation", src: "/logos/trained/hartzell-aviation.webp", ar: 5.149 },
      { name: "Nashville Wire Products", src: "/logos/trained/nashville-wire-products.webp", ar: 1.817 },
      { name: "U.S. Air Force, Air University", src: "/logos/trained/air-university.webp", ar: 0.993 },
      { name: "THWS, Technical University of Applied Sciences Würzburg-Schweinfurt", src: "/logos/trained/thws.webp", ar: 1.994 },
      { name: "Autocar", src: "/logos/trained/autocar.webp", ar: 2.326 },
      { name: "Pinson Valley Heat Treating", src: "/logos/trained/pinson-valley-heat-treating.webp", ar: 2.484 },
      { name: "Continental Aerospace Technologies", src: "/logos/trained/continental-aerospace.webp", ar: 3.419 },
      { name: "Borbet Alabama", src: "/logos/trained/borbet.webp", ar: 4.167 },
      { name: "University of Texas at Arlington", src: "/logos/trained/ut-arlington.svg", ar: 3.129 },
      { name: "University of Kentucky", src: "/logos/trained/university-of-kentucky.svg", ar: 3.74 },
      { name: "Back Forty Brewery", src: "/logos/trained/back-forty-brewery.webp", ar: 1.521 },
      { name: "Steelcase", src: "/logos/trained/steelcase.webp", ar: 4.938 },
      { name: "Viscofan", src: "/logos/trained/viscofan.webp", ar: 2.326 },
      { name: "Benteler", src: "/logos/trained/benteler.webp", ar: 3.47 },
      { name: "Velcon", src: "/logos/trained/velcon.webp", ar: 1.907 },
      { name: "Hoerbiger", src: "/logos/trained/hoerbiger.webp", ar: 2.899 },
      { name: "Arkal Automotive", src: "/logos/trained/arkal.webp", ar: 1.653 },
      { name: "CoachComm", src: "/logos/trained/coachcomm.webp", ar: 3.54 },
    ],
    log: {
      label: "Everything I've done in the lab",
      title: "Tiger Motors Lab log",
      intro: "A running record of my work as a teaching assistant in Auburn's Tiger Motors (Lego) Lab, newest first.",
      terms: [
        {
          term: "Fall 2026",
          items: [
            "Building a digital kanban system for the lab",
            "Lead developer of the Tiger Motors Lean Education Center website",
            "Building a 3D environment of the lab",
            "Presentation to the Apple Manufacturing Academy",
          ],
        },
        {
          term: "Summer 2026",
          items: ["Program director for the summer Lean Six Sigma course abroad, built on the lab's training approach"],
        },
        {
          term: "Spring 2026",
          items: [
            "Advised the Material Handling senior design team and a linear programming project with Dr. Erin Garcia, optimizing the AS/RS and material handling moves and routes",
            "Advised the Manufacturing Cell senior design team: a standardized manual and instructions, validation that the cell meets customer demand, and integration with the barcode scanner signal",
            "Led the pre- and post-run discussions for all 9 production runs (3 runs in each of 3 labs)",
            "Gave 2 lectures: introduction to Lean and the 7 wastes",
            "Took the class to the Kia plant to see real manufacturing (a yearly trip)",
            "Chick-fil-A project",
            "Guided 4 candidates through the lab; lab sessions for a DoD panel and a Boy Scouts training day",
            "Hosted Cub Scout Pack 29, who earned their Modular Design Adventure badge in the lab (March)",
            "Senior design judge for 4 teams at Tiger Walk, Jordan-Hare Stadium",
          ],
        },
        {
          term: "Summer 2025",
          items: ["Lean Manufacturing training for 25+ engineers and managers from Honda's Alabama Auto Plant (May)"],
        },
        {
          term: "Spring 2025",
          items: [
            "Introduced the lab's online platform to THWS faculty and students during International Teaching Week in Germany",
            "Brought the lab's 5S module to THWS's SimCar Lab in Schweinfurt: a full 5S rollout with a sustain audit (first score 2.6 of 5, target 3.0), a 5S lecture for students and feedback on three bachelor thesis projects (May)",
          ],
        },
        {
          term: "Summer 2024",
          items: [
            "Standardized the lab's documentation: a central Box library with one folder per lab, holding complete instructions, photos and everything needed to run it. The foundation of standard work for the TAs, built with Carlos",
            "Helped with the new lab floor and supervised the contractors during installation",
            "Lean Manufacturing training for 30+ Honda Alabama Auto Plant employees (May)",
          ],
        },
        {
          term: "Spring 2024",
          items: ["Presented the Lego Lab to the Alabama Automotive Manufacturers Association (AAMA) in Birmingham", "Two days of Lean Manufacturing training for Hartzell Engine Technologies (April)"],
        },
        {
          term: "Spring 2023",
          items: [
            "Lab lead for 5S, Kaizen and manufacturing cell labs",
            "Kept class attendance",
            "Advised Kaizen improvement projects that raised OEE to target",
            "Lab tours for visitors and E-Day",
            "Named the 2022 JT Black Lean Engineering Student of the Year (February)",
          ],
        },
        {
          term: "Fall 2022",
          items: [
            "Led labs",
            "Standardized the attendance document and procedure",
            "Supported 3 research projects run in the lab (Victoria, Dan and Monir)",
            "Advised students on Kaizen improvements",
            "Lab tours for visitors and E-Day",
            "Poster at the IISE Lean Six Sigma & Data Science Conference in Atlanta on the lab as a hands-on, simulation-based way to teach Lean; won the conference's student Kahoot on Lean (September)",
          ],
        },
      ],
    },
  },
  {
    role: "Program Director, International Lean Six Sigma Green Belt",
    logo: { name: "Auburn University", src: "/logos/work/auburn-university.webp", ar: 1.087 },
    org: "Auburn University",
    place: "USA, Germany & Spain",
    period: "Mar 2025 - Present",
    points: [
      "Designed a 3-week Lean Six Sigma module with a full DMAIC project and deliverables",
      "Led a Six Sigma project on a BSH Bosch vacuum production line that improved the defect identification rate by 65%",
      "Programs run in the United States, Germany and Spain; Italy, Germany and Spain planned for 2027",
    ],
    details: [
      "I designed the three-week Lean Six Sigma module that students complete abroad, built around a full DMAIC project and its deliverables, and I teach it on site.",
      "I handle program logistics and industry partnerships and supervise student improvement projects at partner companies, including a Six Sigma project on a BSH Bosch vacuum production line that improved the defect identification rate by 65%.",
      "Cohorts ran in Germany and in Pamplona, Spain, in 2025 and 2026. Germany 2026 graduates earned the International Lean Six Sigma Green Belt, issued by Auburn and THWS.",
    ],
    countries: [
      { code: "DE", name: "Germany" },
      { code: "ES", name: "Spain" },
      { code: "US", name: "USA" },
    ],
  },
  {
    role: "AI Trainer Specialist",
    logo: { name: "Outlier", src: "/logos/work/outlier.webp", ar: 0.921 },
    org: "Outlier",
    place: "Remote",
    period: "2024 - 2025",
    points: [
      "Trained and evaluated AI models by writing and reviewing prompts and responses",
      "Checked the engineering and technical accuracy of model outputs and gave structured feedback",
      "Met quality standards and deadlines in a self-directed, remote role",
    ],
    details: [
      "I wrote and reviewed prompts and responses used to train and evaluate AI models, checking the engineering and technical accuracy of their outputs and giving structured feedback against quality guidelines.",
      "The role was remote and self-directed, with set quality standards and deadlines.",
    ],
  },
  {
    role: "Data Specialist",
    logo: { name: "Superintendencia de Bancos, República Dominicana", src: "/logos/work/superintendencia-de-bancos.webp", ar: 2.353 },
    org: "Bank Superintendence",
    place: "Dominican Republic",
    period: "2021",
    points: [
      "Executive HR dashboards for senior leadership: headcount, payroll and other key HR metrics",
      "Reusable ETL pipelines that cut about one week from each reporting cycle",
      "Helped implement Great Place to Work: ran the survey and analyzed its results",
    ],
    details: [
      "I reported directly to the HR director and designed the executive dashboards senior leadership used for decisions, tracking headcount, payroll and other key HR metrics.",
      "I built reusable ETL pipelines that cut data preparation by about one week in every reporting cycle, using Excel and Power BI.",
      "I helped implement Great Place to Work at the institution, running the survey and analyzing the data it returned, and I led projects such as digitizing HR databases.",
    ],
    certificate: {
      label: "Business Intelligence with Excel and Power BI, PUCMM, 2021",
      href: "/certificates/pucmm-business-intelligence-power-bi-2021.pdf",
    },
  },
  {
    role: "Engineer III, Processes",
    logo: { name: "Claro", src: "/logos/work/claro.webp", ar: 1.004 },
    org: "Claro Dominicana",
    place: "Dominican Republic",
    period: "2017 - 2021",
    points: [
      "Helped design a new operational system on Netcracker for provisioning and maintaining B2C and B2B services, replacing 12+ separate systems",
      "Analyzed and automated service provisioning processes for operating system services",
      "Assessed system requirements and feasibility to make service activation more efficient",
      "Promoted from Senior Process/Data Analyst (2017 - 2018)",
    ],
    details: [
      "I joined Claro as a Senior Process/Data Analyst and was promoted to Engineer III in the processes team in 2018.",
      "I analyzed the provisioning processes for operating system services, assessed requirements and feasibility, and automated steps to make service activation more efficient. I also worked on the team designing a new internal operational system with Netcracker to provision and maintain B2C and B2B services: before it, the work ran across more than 12 separate systems, and the new system brought it into one, designed around the people using it.",
    ],
  },
  {
    role: "Production Supervisor",
    logo: { name: "Industrial Electric", src: "/logos/work/industrial-electric.webp", ar: 2.237 },
    org: "IE Industrial Electric",
    place: "Dominican Republic",
    period: "2016",
    points: [
      "Supervised about 50 operators against production, safety and quality targets",
      "Coordinated daily production schedules with limited resources",
      "Improved production flow by 14% by finding and relieving the bottleneck with the theory of constraints and value stream mapping",
    ],
    details: [
      "The plant builds control panels, switch panels and electrical meter panels, mostly for industrial and commercial customers with large equipment.",
      "I supervised about 50 plant operators against production, safety and quality requirements, and coordinated daily production schedules with limited resources.",
      "Using the theory of constraints and value stream mapping, I analyzed the line, found the bottleneck and optimized it, improving the flow of production by 14%.",
    ],
  },
];

export const leadership: { title: string; period: string; text: string; short?: string; logo?: Logo; certificate?: CertRef }[] = [
  {
    title: "President, SME Auburn",
    period: "2025 - 2026",
    logo: { name: "SME", src: "/logos/leadership/sme.webp", ar: 2.442 },
    text: "Grew membership from 170 to 230, doubled the officer board from 5 to 10, raised $8,000+ in funding and grants, and organized 6+ events. Now graduate advisor.",
    short: "Grew membership from 170 to 230, doubled the officer board and raised $8,000+. Now graduate advisor.",
  },
  {
    title: "Vice President, SHPE Auburn",
    period: "2023 - 2024",
    logo: { name: "SHPE", src: "/logos/leadership/shpe.webp", ar: 3.225 },
    text: "Society of Hispanic Professional Engineers, Auburn University chapter.",
    certificate: {
      label: "Certified Chapter Leader, SHPE NILA 2022",
      href: "/certificates/shpe-nila-chapter-leader-2022.pdf",
    },
  },
  {
    title: "Industry and outreach",
    period: "2022 - 2026",
    text: "Every year I take the Lean Systems students to the Kia plant for exposure to real manufacturing, and every year I give lab tours at E-Day. Also tours for visiting candidates, a DoD panel and a Boy Scouts training day, and senior design judge for 4 teams.",
    short: "A yearly Kia plant trip with the Lean Systems students, yearly E-Day lab tours, a DoD panel and senior design judging.",
  },
];

// Coverage by Auburn Engineering news.
// image: lead photo of each article (og:image), self-hosted as 16:9 WebP in public/news
export const news: {
  title: string;
  date: string;
  source: string;
  href: string;
  note: string;
  image: string;
  imageAlt: string;
  lang?: string;
}[] = [
  {
    title: "Prozess-Turbo durch US-Team: Für Pax Bräu in Oberelsbach werden schnelle Lösungen gefunden",
    date: "Jun 2026",
    source: "Main-Post",
    href: "https://www.mainpost.de/rhoengrabfeld/kreuzberg/oberelsbach-prozess-turbo-in-oberelsbach-us-team-nimmt-pax-braeu-unter-die-lupe-und-findet-schnelle-loesungen-2-114220703",
    note: "The Germany 2026 Lean Six Sigma cohort analyzed processes at five companies during the two-week program, ending at the Pax Bräu brewery. In German.",
    image: "mainpost",
    imageAlt: "Auburn students and professors in front of the Pax Bräu brewery in Oberelsbach",
    lang: "de",
  },
  {
    title: "ISE grad student wins Systems Showdown competition",
    date: "Apr 2026",
    source: "Auburn Engineering",
    href: "https://eng.auburn.edu/news/2026/04/ise-grad-student-wins-systems-showdown-competition",
    note: "First place at INCOSE's Systems Showdown with ChapterCore, a platform for running student organizations.",
    image: "showdown",
    imageAlt: "Diego Caputo holding the Systems Showdown winner's check with Auburn Engineering faculty",
  },
  {
    title: "Cub Scouts earn modular design badges through ISE lab",
    date: "Mar 2026",
    source: "Auburn Engineering",
    href: "https://eng.auburn.edu/news/2026/03/cub-scouts-earn-modular-design-badges-through-ise-lab",
    note: "Cub Scout Pack 29 earned its Modular Design Adventure badge in the Tiger Motors Lab, building with interchangeable, standardized parts.",
    image: "cubscouts",
    imageAlt: "Cub Scouts holding Lego cars in the Tiger Motors Lab with Diego Caputo, Tom Devall and their den leader",
  },
  {
    title: "Honda returns to Auburn for Lean Manufacturing training",
    date: "May 2025",
    source: "Auburn Engineering",
    href: "https://eng.auburn.edu/news/2025/05/honda-returns-to-auburn-for-lean-manufacturing-training.html",
    note: "More than 25 engineers and managers from Honda's Alabama Auto Plant came back for Lean Manufacturing training in the Tiger Motors Lab.",
    image: "honda25",
    imageAlt: "Honda Alabama Auto Plant engineers and managers with the Tiger Motors Lab team",
  },
  {
    title: "Auburn Engineering hosts continuous improvement industry roundtable",
    date: "Jun 2024",
    source: "Auburn Engineering",
    href: "https://eng.auburn.edu/news/2024/06/auburn-engineering-hosts-continuous-improvement-industry-roundtable.html",
    note: "Leaders from Honda, Holcim, Brose, Navistar and others on building an operational excellence culture.",
    image: "roundtable",
    imageAlt: "Industry leaders around a conference table at the continuous improvement roundtable",
  },
  {
    title: "Honda engineers embrace Lean Manufacturing principles in Tiger Motors Lab",
    date: "May 2024",
    source: "Auburn Engineering",
    href: "https://eng.auburn.edu/news/2024/05/honda-engineers-embrace-lean-manufacturing-principles-in-tiger-motors-lab",
    note: "More than 30 Honda Alabama Auto Plant employees took part in Lean Manufacturing training in the Tiger Motors Lab.",
    image: "honda24",
    imageAlt: "Honda Alabama Auto Plant employees holding Lego cars in the Tiger Motors Lab",
  },
  {
    title: "Hartzell Engine Tech elevates manufacturing practices through Tiger Motors training",
    date: "Apr 2024",
    source: "Auburn Engineering",
    href: "https://www.eng.auburn.edu/news/2024/04/hartzell-engine-tech-elevates-manufacturing-practices-through-tiger-motors-training.html",
    note: "The Montgomery aerospace supplier spent two days in lean manufacturing training in the Tiger Motors Lab.",
    image: "hartzell",
    imageAlt: "Hartzell Engine Tech team in the Tiger Motors Lab",
  },
  {
    title: "ISE graduate student presented Lean Engineering Award",
    date: "Feb 2023",
    source: "Auburn Engineering",
    href: "https://eng.auburn.edu/news/2023/02/ise-graduate-student-presented-lean-engineering-award",
    note: "Named the 2022 JT Black Lean Engineering Student of the Year.",
    image: "jtblack",
    imageAlt: "Diego Caputo receiving the JT Black Lean Engineering award",
  },
];

// level: graduation-cap rank mark (1 bar bachelor's, 2 master's, 3 doctorate in platinum)
// certificate: graduate certificates get a certificate icon instead of a cap, plus a quiet link to the PDF
export const education: {
  degree: string;
  school: string;
  year: string;
  level: 0 | 1 | 2 | 3;
  honor?: string; // Latin honors, shown after the degree in the accent color
  certificate?: CertRef;
}[] = [
  { degree: "PhD, Industrial & Systems Engineering", school: "Auburn University", year: "Expected Dec 2027", level: 3 },
  { degree: "MS, Industrial & Systems Engineering", school: "Auburn University", year: "Expected Aug 2027", level: 2 },
  {
    degree: "Master of Engineering Management",
    school: "Auburn University",
    year: "2023",
    level: 2,
    certificate: { label: "Diploma", href: "/certificates/auburn-master-engineering-management-diploma-2023.pdf" },
  },
  {
    degree: "Graduate Certificate, Modeling and Data Analytics",
    school: "Auburn University",
    year: "2025",
    level: 0,
    certificate: { label: "Certificate", href: "/certificates/auburn-modeling-and-data-analytics-certificate-2025.pdf" },
  },
  {
    degree: "BS, Industrial Engineering",
    school: "PUCMM, Dominican Republic",
    year: "2017",
    level: 1,
    honor: "Magna Cum Laude",
    certificate: { label: "Diploma", href: "/certificates/pucmm-bs-industrial-engineering-diploma-2017.pdf" },
  },
];

// years: per-year links shown in one line (e.g. each IPC winners list)
export const honors: {
  title: string;
  year: string;
  href?: string;
  years?: { label: string; href: string }[];
  certificate?: CertRef;
  logo?: Logo;
}[] = [
  {
    title: "Winner, INCOSE Systems Showdown",
    year: "2026",
    logo: { name: "INCOSE", src: "/logos/leadership/incose.webp", ar: 1.792 },
    href: "https://eng.auburn.edu/news/2026/04/ise-grad-student-wins-systems-showdown-competition",
  },
  {
    title: "JT Black Lean Engineering Student of the Year",
    year: "2022",
    href: "https://eng.auburn.edu/news/2023/02/ise-graduate-student-presented-lean-engineering-award",
    certificate: { label: "Award certificate", href: "/certificates/auburn-jt-black-lean-engineering-award-2022.pdf" },
  },
  {
    title: "IPC Scholarship",
    year: "2023, 2024, 2025",
    logo: { name: "IPC", src: "/logos/leadership/ipc.webp", ar: 2.692 },
    years: [
      { label: "2023", href: "https://www.electronicsfoundation.org/2023-scholarship-winners" },
      { label: "2024", href: "https://www.electronicsfoundation.org/2024-scholarship-winners" },
      { label: "2025", href: "https://www.electronicsfoundation.org/2025-scholarship-winners" },
    ],
  },
  {
    title: "Lean Six Sigma Green Belt",
    year: "Auburn University, 2023",
    certificate: { label: "Certificate", href: "/certificates/auburn-lean-six-sigma-green-belt-2023.pdf" },
  },
];

// Full list for /certificates (not on the home page). Files live in public/certificates.
// The main credentials (Green Belts, graduate certificate) come from `credentials` above.
export const certificates: {
  group: "Leadership, data and research" | "Other training";
  title: string;
  issuer: string;
  date: string;
  note?: string;
  href: string;
  lang?: string;
  logo?: string;
  shortTitle?: string;
}[] = [
  {
    group: "Leadership, data and research",
    title: "Certified Chapter Leader, Auburn University Chapter",
    logo: "/work/shpe-logo.png",
    issuer: "SHPE, 36th National Institute for Leadership Advancement (NILA)",
    date: "Jul 2022",
    href: "/certificates/shpe-nila-chapter-leader-2022.pdf",
  },
  {
    group: "Leadership, data and research",
    title: "Verified AI Research Certificate: Winter AI Bootcamp for Researchers",
    shortTitle: "Winter AI Bootcamp for Researchers",
    logo: "/work/scite-logo.png",
    issuer: "scite (Research Solutions), issued through GutenbergCerts",
    date: "Dec 2026",
    note: "Open Badge 3.0, verifiable online",
    href: "/certificates/scite-winter-ai-bootcamp-for-researchers-2026.pdf",
  },
  {
    group: "Leadership, data and research",
    title: "Responsible Conduct of Research",
    logo: "/work/citi-logo.png",
    issuer: "CITI Program, under requirements set by Auburn University",
    date: "Nov 2026",
    note: "Valid through Nov 2029",
    href: "/certificates/citi-responsible-conduct-of-research-2026.pdf",
  },
  {
    group: "Leadership, data and research",
    title: "Human Subjects Research: Social and Behavioral (IRB)",
    logo: "/work/citi-logo.png",
    issuer: "CITI Program, under requirements set by Auburn University",
    date: "Dec 2026",
    note: "Basic course. Valid through Dec 2029",
    href: "/certificates/citi-irb-social-behavioral-research-2026.pdf",
  },
  {
    group: "Leadership, data and research",
    title: "Records-Based Research (IRB)",
    logo: "/work/citi-logo.png",
    issuer: "CITI Program, under requirements set by Auburn University",
    date: "Dec 2026",
    note: "Basic course. Valid through Dec 2029",
    href: "/certificates/citi-irb-records-based-research-2026.pdf",
  },
  {
    group: "Leadership, data and research",
    title: "Workers as Research Subjects: A Vulnerable Population (IRB)",
    logo: "/work/citi-logo.png",
    issuer: "CITI Program, under requirements set by Auburn University",
    date: "Dec 2026",
    note: "Basic course. Valid through Dec 2029",
    href: "/certificates/citi-irb-workers-as-research-subjects-2026.pdf",
  },
  {
    group: "Leadership, data and research",
    title: "Business Intelligence with Excel and Power BI",
    logo: "/work/pucmm-logo.png",
    issuer: "TEP, Pontificia Universidad Católica Madre y Maestra (PUCMM)",
    date: "Mar 2021",
    note: "27-hour specialized course. Certificate in Spanish",
    href: "/certificates/pucmm-business-intelligence-power-bi-2021.pdf",
  },
  {
    group: "Other training",
    title: "Phish or Treat? Phishing Edition",
    shortTitle: "Phishing awareness",
    issuer: "KnowBe4 security awareness training",
    date: "Oct 2022",
    href: "/certificates/knowbe4-phishing-2022.pdf",
  },
  {
    group: "Other training",
    title: "Don't Be Like Rick: Two-Factor Authentication",
    shortTitle: "Two-factor authentication",
    issuer: "KnowBe4 security awareness training",
    date: "Oct 2022",
    href: "/certificates/knowbe4-two-factor-authentication-2022.pdf",
  },
  {
    group: "Other training",
    title: "Nueva Normalidad Laboral: Colaboradores",
    shortTitle: "Nueva Normalidad Laboral",
    issuer: "Capacítate para el Empleo (CARSO)",
    date: "Jul 2020",
    note: "Certificate in Spanish",
    href: "/certificates/carso-nueva-normalidad-laboral-2020.pdf",
    lang: "es",
  },
  {
    group: "Other training",
    title: "Salary Negotiation: Learn the Negotiation Mindset",
    shortTitle: "Salary negotiation",
    issuer: "Udemy",
    date: "Sep 2017",
    href: "/certificates/udemy-salary-negotiation-2017.pdf",
  },
];

export const about = {
  body: "I grew up in a family of engineers and started my career in the Dominican Republic. Now I'm finishing a PhD at Auburn on how lean manufacturing is taught and evaluated. I've supervised a plant floor, built data pipelines for a bank regulator, and today I teach lean inside a working automotive learning lab.",
  bodyShort: "An engineer from the Dominican Republic, finishing a PhD at Auburn on how lean manufacturing is taught. I've run a plant floor, built data pipelines for a bank regulator, and now teach lean in an automotive learning lab.",
  ai: "I use AI the way a good engineer uses any tool: to see the system faster. That means AI-assisted software for analysis and training, evaluating models for technical accuracy, and teaching engineers to use it with judgment.",
  aiShort: "I use AI to see the system faster: AI-assisted analysis and training tools, model evaluation, and teaching engineers to use it with judgment.",
  research: [
    "Lean manufacturing training and evaluation",
    "Continuous improvement and operational excellence",
    "AI applications in industrial engineering",
    "Digital and experiential manufacturing education",
  ],
  languages: "English and Spanish",
};

// "Outside the lab": Diego's drone side business. Both visuals on the page are
// placeholders (generated terrain, drawn thermal scene) until real projects exist.
export const outside = {
  title: "Drones for engineering",
  brand: {
    name: "DDrone",
    logo: "/outside/ddrone-logo.png",
    instagram: { handle: "@ddronerd", href: "https://www.instagram.com/ddronerd/" },
    youtube: { label: "YouTube", href: "https://www.youtube.com/c/DiegoCaputoDrone" },
  },
  lede: "Outside research, I run DDrone, a side business flying drones for engineering work. It's the same habit as the lab: measure first, then decide. Every flight ends in data an engineer can use. On weekends I race with the Auburn Flyers, Auburn's cycling team, and at my desk I design and 3D print parts.",
  ledeShort: "I run DDrone, a side business flying drones for engineering work, and race with the Auburn Flyers, Auburn's cycling team.",
  photogrammetry: {
    title: "Photogrammetry and 3D terrain",
    text: "Georeferenced flights capture hundreds of overlapping high-resolution photos. Stitching them together produces photo-accurate 3D models and height-accurate topographic maps that can be measured, planned on and compared over time.",
    short: "Georeferenced flights stitched into measurable 3D models and topographic maps.",
    tags: ["Georeferenced capture", "Image stitching", "3D models", "Topographic maps", "Contours"],
  },
  thermal: {
    title: "Thermal inspection",
    text: "Thermal imaging shows what the eye can't: leaks, failed insulation, trapped moisture and energy losses across roofs, buildings and plant equipment. One flight becomes a ranked list of fixes.",
    short: "Thermal flights find leaks, failed insulation and energy losses. One flight becomes a ranked list of fixes.",
    tags: ["Leak detection", "Heat loss", "Energy efficiency", "Building envelope"],
  },
  // Gaussian splatting: personal practice, toward a digital twin of the Lego lab
  splat: {
    title: "Rebuilding real rooms in 3D",
    text: "A side project heading toward a digital twin of the Tiger Motors Lego lab. Overlapping photos, or frames from a video, go through structure from motion (COLMAP or RealityScan), which works out where every camera stood. I compiled the open-source LichtFeld Studio from its source code for my Apple Silicon Mac and train 3D Gaussian splats with it, so far on public datasets: the room here comes from 225 photos, and a 251-photo truck trained in under 3 minutes into 300,000 splats. Then I clean the floaters, export the model and bring it into Blender to add people and objects and render. The Lego lab is next, once I have enough overlapping photos of it.",
    short: "Photos in, a 3D room out: camera poses from COLMAP, Gaussian splats trained in open-source LichtFeld Studio, cleaned and rendered in Blender. The Lego lab is next.",
    steps: ["Capture overlapping photos or video", "Solve camera poses (COLMAP)", "Train splats (LichtFeld Studio)", "Clean floaters", "Render in Blender"],
    tags: ["Gaussian splatting", "COLMAP", "LichtFeld Studio", "Blender", "Open source"],
    photo: {
      src: "/work/splat-room-1600.webp",
      srcSet: "/work/splat-room-800.webp 800w, /work/splat-room-1600.webp 1600w",
      alt: "A playroom reconstructed as a 3D Gaussian splat from photos: a rainbow rug, alphabet floor mats, a red beanbag and a small table with toys",
      caption: "A room rebuilt from 225 photos, seen from a new angle (Deep Blending playroom dataset)",
      width: 1600,
      height: 900,
    },
  },
  // 3D printing: the animated printer (components/printer) plus one real
  // project told in steps (a step without a photo shows as a drawn tile).
  printing: {
    project: "One project, start to finish: a printed insert for an oval tube",
    title: "3D printing and rapid prototyping",
    text: "I design parts in Fusion 360 and print them to test ideas fast: fixtures, brackets, replacement parts and prototypes that go from a sketch to something you can hold the same day. It's lean thinking applied to hardware: build a little, measure, test, change the model and print again.",
    short: "I design parts in Fusion 360 and print them to test ideas fast: fixtures, brackets, replacement parts and prototypes. Build, measure, test, print again.",
    steps: [
      {
        label: "Measure",
        detail: "Calipers on the tube's opening",
        photo: {
          thumb: "/outside/printing/measure-640.webp",
          thumbSet: "/outside/printing/measure-640.webp 640w, /outside/printing/measure-1600.webp 1600w",
          src: "/outside/printing/measure-1600.webp",
          alt: "Digital calipers measuring the oval opening of a tube",
          caption: "Measuring the tube's oval opening with calipers",
          width: 1200,
          height: 1600,
          position: "50% 60%",
        },
      },
      {
        label: "Trace",
        detail: "Inside and outside profiles on a photo",
        photo: {
          thumb: "/outside/printing/trace-640.webp",
          thumbSet: "/outside/printing/trace-640.webp 640w, /outside/printing/trace-1600.webp 1600w",
          src: "/outside/printing/trace-1600.webp",
          alt: "Photo of the tube's opening with the outside profile traced in yellow and the inside in blue, a tape measure for scale",
          caption: "Checking the profile on a photo: outside (pointed) in yellow, inside (rounded ends) in blue",
          width: 860,
          height: 900,
          position: "50% 45%",
        },
      },
      {
        label: "Model",
        detail: "Profile points plotted in millimeters",
        photo: {
          thumb: "/outside/printing/model-640.webp",
          thumbSet: "/outside/printing/model-640.webp 640w, /outside/printing/model-1600.webp 1600w",
          src: "/outside/printing/model-1600.webp",
          alt: "Plots of the insert: a 3/4 view, a view from below and the top-view profile in millimeters",
          caption: "The insert's geometry plotted in millimeters: 3/4 view, from below and the top-view profile",
          width: 1600,
          height: 640,
          position: "22% 50%",
        },
      },
      {
        label: "Design",
        detail: "The insert modeled in 3D",
        photo: {
          thumb: "/outside/printing/design-640.webp",
          thumbSet: "/outside/printing/design-640.webp 640w, /outside/printing/design-1600.webp 1600w",
          src: "/outside/printing/design-1600.webp",
          alt: "The oval insert modeled in 3D software, with the move gizmo on it",
          caption: "The insert modeled in 3D",
          width: 1320,
          height: 794,
          position: "52% 50%",
        },
      },
      {
        label: "Print",
        detail: "On a Bambu Lab A1",
        photo: {
          thumb: "/outside/printing/print-640.webp",
          thumbSet: "/outside/printing/print-640.webp 640w, /outside/printing/print-1600.webp 1600w",
          src: "/outside/printing/print-1600.webp",
          alt: "The finished grey insert on the textured PEI plate of a Bambu Lab A1 printer",
          caption: "The insert, fresh off a Bambu Lab A1",
          width: 900,
          height: 1600,
          position: "50% 60%",
        },
      },
      {
        label: "Fit",
        detail: "The printed insert in the tube",
        photo: {
          thumb: "/outside/printing/fit-640.webp",
          thumbSet: "/outside/printing/fit-640.webp 640w, /outside/printing/fit-1600.webp 1600w",
          src: "/outside/printing/fit-1600.webp",
          alt: "The black printed insert fitted into the tube",
          caption: "The printed insert fitted in the tube",
          width: 900,
          height: 1600,
          position: "50% 40%",
        },
      },
    ] as { label: string; detail: string; photo?: GalleryItem }[],
  },
  // Auburn Flyers: Auburn University's club cycling race team (SECCC, USA Cycling).
  // Originals in /Photos/Auburn Flyers cycling (gitignored).
  cycling: {
    title: "Auburn Flyers cycling",
    text: "I'm an active member of the Auburn Flyers, Auburn University's cycling race team in the Southeastern Collegiate Cycling Conference (USA Cycling). The same lean habits show up on the bike: plan the work, read the data, improve every week.",
    short: "Former road captain of the Auburn Flyers, Auburn's collegiate race team (USA Cycling). Plan the work, read the data, improve every week.",
    roles: [
      { title: "Road captain", detail: "Former captain and leader of the road cycling division." },
      { title: "Training", detail: "Coordinated team training rides and race preparation." },
      { title: "Race hosting", detail: "Helped host collegiate road and mountain bike races in Auburn for the conference." },
      { title: "Racing", detail: "Raced for Auburn at conference road events across the Southeast." },
    ],
    tags: ["Team leadership", "Road racing", "Event operations", "USA Cycling collegiate"],
    photos: [
      {
        thumb: "/outside/cycling/auburn-kit-thumb.webp",
        src: "/outside/cycling/auburn-kit.webp",
        alt: "Diego Caputo in the Auburn cycling kit with his bike at a race",
        caption: "After a race in the Auburn kit",
        width: 924,
        height: 2000,
        position: "50% 30%",
      },
      {
        thumb: "/outside/cycling/finish-thumb.webp",
        src: "/outside/cycling/finish.webp",
        alt: "Diego Caputo riding toward the finish line of a road race",
        caption: "Riding to the finish line",
        width: 1170,
        height: 780,
      },
      {
        thumb: "/outside/cycling/race-start-thumb.webp",
        src: "/outside/cycling/race-start.webp",
        alt: "Auburn Flyers riders rolling out at the start of a road race at sunset",
        caption: "Race start with the Auburn Flyers",
        width: 2000,
        height: 1500,
        position: "58% 50%",
      },
      {
        thumb: "/outside/cycling/golden-hour-thumb.webp",
        src: "/outside/cycling/golden-hour.webp",
        alt: "Diego Caputo, number 308, with Auburn teammates before a race at golden hour",
        caption: "Before the start, number 308",
        width: 1500,
        height: 2000,
      },
      {
        thumb: "/outside/cycling/staging-thumb.webp",
        src: "/outside/cycling/staging.webp",
        alt: "Riders from Auburn and other schools lining up before a collegiate road race",
        caption: "Lining up with riders from across the conference",
        width: 2000,
        height: 1500,
      },
      {
        thumb: "/outside/cycling/teammates-thumb.webp",
        src: "/outside/cycling/teammates.webp",
        alt: "Diego Caputo and an Auburn Flyers teammate on their bikes before a race",
        caption: "With a teammate before a road race",
        width: 1125,
        height: 1500,
      },
    ] as GalleryItem[],
  },
};
