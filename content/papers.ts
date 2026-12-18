// Full pages for two of the research papers (/research/lean-training-review/
// and /research/tiger-motors-platform/). Plain-language descriptions with the
// manuscripts' numbers (ASEE 2027 review v10; SMTA Pan Pac 2027 paper v11),
// not the manuscripts' text: the papers themselves are not published here.
// The CI/OpEx paper has its own walkthrough at /research/opex-framework/.

import type { CaseHeader } from "@/components/case/CaseLayout";

// ---- Systematic review (ASEE 2027) -------------------------------------------

export const review = {
  header: {
    path: "/research/lean-training-review",
    title: "Lean Training Review",
    subtitle: "Using Lean thinking to evaluate how Lean manufacturing is taught: a systematic review and waste-based taxonomy",
    lede:
      "Every new hire is a learner, so how a plant trains people is a capacity question. I treated Lean training itself as a production process, with the learner as the unit of flow, and asked what waste each way of teaching Lean carries before any learning happens.",
    headline: { value: "104", label: "studies coded", sub: "from 9,048 records in Scopus, Web of Science and IEEE Xplore, 2000-2026" },
    facts: [
      ["Venue", "ASEE Annual Conference 2027"],
      ["Status", "Abstract accepted"],
      ["Authors", "D. Caputo, J. Valenzuela, T. Devall, G. Gil"],
      ["My role", "First author: search, screening, coding, analysis"],
      ["Method", "PRISMA 2020 systematic review"],
      ["Agreement", "98.8% on screening (κ = 0.98)"],
    ],
    tags: ["systematic-review", "prisma-2020", "lean", "seven-wastes", "training"],
  } satisfies CaseHeader,
  sections: [
    { id: "question", label: "Question" },
    { id: "lens", label: "Training as a production process" },
    { id: "method", label: "Method" },
    { id: "findings", label: "What the 104 studies show" },
    { id: "matrix", label: "Method-by-waste matrix" },
    { id: "tradeoff", label: "The trade-off" },
    { id: "limits", label: "Limits and next" },
  ],
  // the seven wastes, read with the learner as the unit of flow
  wastes: [
    ["Transportation", "Moving learners, trainers or equipment to where training happens: travel to a learning factory or a plant."],
    ["Inventory", "Idle capacity and knowledge stockpiled: a lab used a few hours a week, theory taught long before it is used."],
    ["Motion", "Extra effort inside a session: hunting for parts, awkward VR controls, a confusing interface."],
    ["Waiting", "The learner idle: fixed start dates and class times, waiting a turn at a shared station or headset."],
    ["Overproduction", "More content than the learner needs, or before it's needed: one generic course for every role."],
    ["Overprocessing", "Steps that add no learning: set-up and briefings rebuilt for every group, duplicate assessments."],
    ["Defects", "Learning that doesn't happen or doesn't transfer to the job."],
  ] as [string, string][],
  method: [
    ["Search", "Scopus, Web of Science and IEEE Xplore, 2000 to 2026, October 2026: 9,048 records, 182 duplicates removed."],
    ["Screen", "Titles and abstracts checked against written criteria with AI support; I confirmed every decision. A second reviewer checked 80 of them: 79 agreed (κ = 0.98)."],
    ["Read in full", "138 full texts assessed, 34 excluded with a coded reason, 104 included."],
    ["Classify", "One main delivery method per study, grouped into seven families on two dimensions: physical, virtual or hybrid, and whether the learner handles a real or simulated system."],
    ["Code the wastes", "Each of the seven wastes coded present, mitigated or not determinable from the training design, with a justification and page reference."],
    ["Check", "A second reviewer coded 30 full texts blind. The rules with the lowest agreement were rewritten and every study recoded."],
  ] as [string, string][],
  findings: [
    "Physical, in-person formats dominate: games and simulations are 35% of studies and learning factories 27%. Virtual formats (VR, AR, 360°, digital twins, online, computer games) are 21%.",
    "Evaluation is thin: 48 of 104 studies report no evaluation or only learner opinions, 4 measure behavior on the job, and 3 show transfer to the job. The median sample is 38 learners.",
    "Most learners are university students (58 studies); only 8 studies train operators, technicians, engineers or managers alone.",
    "Waiting is present in 99 studies and transportation in 98, because nearly every format runs in scheduled sessions at a physical place. Overprocessing is present in 68, mostly games that must be set up, run and reset for each group.",
    "No study used Lean waste to evaluate how training is delivered. Only 2 used Lean to design the training itself.",
  ],
  // present / mitigated counts per delivery family (Table 3 of the review)
  matrixHead: ["Delivery family", "n", "Transp.", "Waiting", "Invent.", "Overproc.", "Defects"],
  matrix: [
    ["Physical game or simulation", 36, "36 / 0", "36 / 0", "4 / 15", "31 / 1", "4 / 25"],
    ["Learning factory or lab", 28, "28 / 0", "27 / 0", "3 / 11", "17 / 1", "5 / 13"],
    ["Course or curriculum", 12, "12 / 0", "12 / 0", "3 / 6", "6 / 0", "2 / 9"],
    ["Company training or project", 6, "6 / 0", "6 / 0", "1 / 4", "3 / 0", "2 / 4"],
    ["VR, AR, 360°, digital twin", 9, "8 / 1", "7 / 2", "0 / 7", "5 / 2", "2 / 3"],
    ["Online, e-learning, blended", 7, "3 / 4", "5 / 2", "1 / 2", "5 / 2", "1 / 6"],
    ["Computer simulation or game", 6, "5 / 1", "6 / 0", "0 / 5", "1 / 1", "0 / 3"],
    ["All studies", 104, "98 / 6", "99 / 4", "12 / 50", "68 / 7", "16 / 63"],
  ] as [string, number, string, string, string, string, string][],
  tradeoff: [
    "The formats with the most hands-on fidelity carry the most access waste: company training, learning factories and physical games sit at 69-75% of the access wastes.",
    "VR, AR and 360° (56%) and online delivery (43%) carry the least, but give learners much less to handle.",
    "Only 1 of the 11 studies that can be taken fully remotely lets learners work with real equipment. Real-system learning with low access waste is the empty corner of the map.",
    "The Lean House already suggests remedies: just-in-time access for the access wastes, standardized work for overprocessing, jidoka (built-in feedback) for defects. That is what the platform paper designs.",
  ],
  limits: [
    "Waste codes are judgments from each study's described design, not measurements.",
    "Second-reviewer agreement on the waste codes was moderate (κ = 0.50, 0.59 after recoding); transportation and waiting mainly separate on-site from remote delivery rather than ranking formats.",
    "Each study gets one main method, though many mix formats. Dropping the 23 weakest-fitting studies moved no waste share by more than 5 points.",
    "Next: sharpen the low-agreement definitions, add citation searching, draw learner value stream maps per family, and weigh waste against outcomes, cost and access.",
  ],
};

// ---- Platform paper (SMTA Pan Pac 2027) ------------------------------------------

export const platform = {
  header: {
    path: "/research/tiger-motors-platform",
    title: "Lean Training Platform",
    subtitle: "Extending experiential Lean manufacturing education beyond the laboratory: an immersive digital platform",
    lede:
      "Lean is learned best by doing, but a physical lab means travel, fixed schedules, limited seats and the same set-up for every group. The review showed those are wastes. This paper designs the Tiger Motors Lean Education Center around removing them while keeping a real, running factory as the place learners study.",
    headline: { value: "7", label: "wastes mapped to design", sub: "each training waste traced to a platform feature and the Lean principle behind it" },
    facts: [
      ["Venue", "SMTA Pan Pacific Symposium 2027"],
      ["Status", "Abstract accepted"],
      ["Authors", "D. Caputo, G. Gil, T. Devall, J. Valenzuela"],
      ["My role", "First author; lead developer of the platform"],
      ["Funding", "NSF IUSE: EDU, DUE-2417082"],
      ["Platform", "tigermotorslean.com, free"],
    ],
    tags: ["design-science", "lean-house", "360-video", "workforce", "nsf"],
  } satisfies CaseHeader,
  sections: [
    { id: "problem", label: "Problem" },
    { id: "facility", label: "The real factory behind it" },
    { id: "waste", label: "Waste to design" },
    { id: "flow", label: "How a learner moves through it" },
    { id: "fives", label: "Example: the 5S module" },
    { id: "framework", label: "A reusable framework" },
    { id: "results", label: "Early classroom results" },
    { id: "next", label: "Status and next" },
  ],
  facility: [
    "The Integrated Manufacturing Facility (Tiger Motors) is a 4,000 sq ft (372 m²) lab at Auburn that simulates a high-volume automotive plant.",
    "It builds two building-block vehicle models at a 60-second cycle time across 15 workstations: two U-shaped subassembly cells feed a five-station conveyor line that ends in automated inspection.",
    "An AS/RS holds raw stock, a two-bin system replenishes stations, kanban signals driven by a heijunka schedule move subassemblies, and a machining cell supplies just in time and in sequence.",
    "Students run the same line three ways each semester: as mass production, as a Lean system, and after kaizen. All three runs were filmed in 360°.",
  ],
  wasteRows: [
    { test: "Transportation", outcome: "Just-in-time", detail: "Travel to a classroom, lab or plant → delivered to any browser or installed app; the real facility comes to the learner in 360°." },
    { test: "Waiting", outcome: "Just-in-time", detail: "Fixed class times and turns at a shared station → self-paced and on demand; progress saved across devices." },
    { test: "Inventory", outcome: "Just-in-time, flow", detail: "A lab idle between sessions → one capture serves many learners without competing for seats." },
    { test: "Overproduction", outcome: "Pull", detail: "The whole course for everyone, locked in order → every module open; learners pull what they need." },
    { test: "Overprocessing", outcome: "Standardized work", detail: "Set up, run and reset for every group → recordings reused, one delivery structure for every module." },
    { test: "Defects", outcome: "Jidoka", detail: "Feedback depends on instructor time → an explanation after every quiz answer, 8 of 10 to pass, retakes; lectures count only when watched to the end." },
    { test: "Motion", outcome: "Standardized work", detail: "Headsets, awkward controls, motion sickness → a standard browser, one navigation pattern, four languages." },
  ],
  flow: [
    ["Explore the lab", "Open to everyone: an interactive plant layout (material flow and kanban flow), a 3D model and 360° tour, and 360° video of students running the line."],
    ["Lean House training", "Five modules on the Lean House: People, Standardization, Jidoka, Just-in-Time, Continuous Improvement. A free account saves progress."],
    ["One standard sequence", "Learn (lecture), Explore (reading or podcast), Apply (360° lab activity), Experience (production video), then the quiz. Each module opens with a short interactive exercise."],
    ["Built-in quality", "The quiz unlocks after every resource is done: 10 items, an explanation after each, 8 correct to pass, best score kept."],
    ["Certificate", "All resources and five quizzes complete earns a certificate. A feedback form feeds revisions."],
  ] as [string, string][],
  content: "In total: 11 lectures, 5 readings or podcasts, 6 360° lab activities, 3 production videos and 50 quiz items, in English, Spanish, German and Italian.",
  fiveS:
    "It's your first day as a manager on the Tiger Motors line, and your job is to find what's off standard. You move freely through 20 linked 360° panoramas of the lab. Pick a deviation and the activity shows a photo of the station and asks which of the five S's was neglected first, then shows the answer. Closing questions move from finding deviations to managing them, like how to approach a supervisor whose area has many. You get a score, the number found and the time.",
  framework: [
    ["Define value", "From the learner's side: the competencies to build and the topics that carry them."],
    ["Map the learner's value stream", "From access to assessment, marking each step that adds no value with one of the seven wastes."],
    ["Pick a countermeasure", "From the Lean House: just-in-time and pull for access and overproduction, standardized work for overprocessing, jidoka for defects."],
    ["Keep the fidelity that creates value", "Capture the real system where the skill is used instead of replacing it with a synthetic one."],
    ["Build in check and act", "Measures inside the training, a feedback channel, and a formal evaluation of learning."],
  ] as [string, string][],
  results: [
    "Across 148 students in 2025-26, quiz scores rose from 50-56% to 80-86% in the 5S and value stream mapping modules (p < .001).",
    "Graduate students who used video access scored about the same on the final exam as those in the physical lab: 80.6% vs. 83.4%.",
    "Teams from more than 20 organizations have trained with it, including Honda, GE Aerospace and Brose.",
  ],
  next: [
    "The paper itself is about the design and the reasoning behind it; a full evaluation of learning on the platform is a separate study.",
    "Recorded access to a real place is not the same as running its equipment, so the platform complements the physical lab: before and after lab sessions on campus, and a real Lean system to study for remote learners.",
    "Next: measure knowledge gains, compare remote and physical lab learning, study platform use and feedback, and add a lab activity for the Jidoka module.",
  ],
};
