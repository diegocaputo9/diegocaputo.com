// Vision AOI project page (/ai/vision-aoi/; first called Lego Inspector). Every figure here is recorded
// output from the project folder (~/Desktop/Lego Inspector, Dec 18 2026):
//   lego.py test          -> 18/18 checks correct (synthetic_test.py)
//   tests/limits_test.py  -> missing 8/8, moved 1 stud 8/8, wrong color 8/8,
//                            turned 5/5, raised 1 plate 0/8, false alarms 0/4
//   data/inspection_log.csv -> 12 real inspections of kit 30709, 138-231 ms
// No real-photo accuracy yet: no inspection has a good/bad label.

export const caseStudy = {
  slug: "vision-aoi",
  path: "/ai/vision-aoi",
  title: "Vision AOI",
  subtitle: "Automated optical inspection (AOI) for manual assembly, prototyped in the Tiger Motors Lego lab",
  lede:
    "An iPhone camera and OpenCV check every step of a build: is each part there, in the right place, turned the right way and the right color? Teach it a step with one golden photo; it explains what went wrong instead of just saying fail. Open source, built to deploy in any industry.",
  headline: { value: "29/29", label: "defects caught", sub: "in the detection-limits test, 0 false alarms on good builds" },
  facts: [
    ["Track", "AI · computer vision"],
    ["Team", "Solo"],
    ["My part", "Everything: vision engine, app, Mac camera bridge, tests"],
    ["Dates", "December 2026"],
    ["Stack", "Python, OpenCV, Flask, Swift, SQLite"],
    ["Code", "Open source, being published on GitHub"],
  ] as [string, string][],
  tags: ["computer-vision", "quality", "aoi", "lean"],
};

export const sections = [
  { id: "problem", label: "Problem" },
  { id: "approach", label: "Approach" },
  { id: "result", label: "Result" },
  { id: "failed", label: "Where it fails" },
  { id: "next", label: "What's next" },
];

// How the engine checks a photo (inspector/vision.py, in order).
export const pipeline = [
  ["Straighten", "Find the 4 printed markers on the mat and warp the photo to a flat, top-down view."],
  ["Correct the light", "Balance the color against the mat's white reference, so a darker room still matches."],
  ["Line up", "Move and rotate the test build onto the golden build; it may sit a few mm or degrees off."],
  ["Check every piece", "Color: is its Lego color there? Shape: does the box look like the golden photo? Start: does it still look like before this step? Then the piece is missing."],
  ["Look outside the boxes", "Anything else that differs from the golden photo is an extra or misplaced piece."],
  ["Verdict", "PASS only if everything passes; every FAIL says which piece and why."],
] as [string, string][];

// Terminal replay: commands and the lines they printed. Chapters 2 and 3 are
// the recorded output of `lego.py test`; chapter 1 shows the setup commands
// from the README (no output is invented for them).
export type Line = { kind: "cmd" | "out" | "ok" | "fail" | "note"; text: string };
export const replay: { title: string; tag: string; lines: Line[] }[] = [
  {
    title: "set up",
    tag: "README · Everyday use",
    lines: [
      { kind: "cmd", text: "python3 -m venv .venv && .venv/bin/pip install -r requirements.txt" },
      { kind: "cmd", text: ".venv/bin/python lego.py make-mat" },
      { kind: "note", text: "# print the mat at 100%: 4 corner markers + a white reference" },
      { kind: "cmd", text: ".venv/bin/python lego.py install-app" },
      { kind: "note", text: "# Lego Inspector.app on the Desktop: iPhone camera + local server" },
    ],
  },
  {
    title: "teach a step",
    tag: "vision.propose_pieces",
    lines: [
      { kind: "cmd", text: ".venv/bin/python lego.py test" },
      { kind: "out", text: "Step 1 proposed: Black piece 1, Red piece 1, Black piece 2" },
      { kind: "ok", text: "ok  step 1: found 3 pieces (black chassis+wheels, red body, black cockpit)" },
      { kind: "out", text: "Step 2 proposed: Red piece 1, Black piece 1, Yellow piece 1, Yellow piece 2" },
      { kind: "ok", text: "ok  step 2: found exactly the 4 added pieces" },
    ],
  },
  {
    title: "inspect",
    tag: "vision.inspect_canonical",
    lines: [
      { kind: "ok", text: "ok  good, moved 6/-4 mm, rotated 5 deg      -> PASS  (108 ms)" },
      { kind: "ok", text: "ok  good, one marker covered by a hand     -> PASS  (123 ms)" },
      { kind: "fail", text: "ok  missing tail light                    -> FAIL Red piece 1  (183 ms)" },
      { kind: "fail", text: "ok  yellow part in the wrong spot         -> FAIL Yellow piece 2  (145 ms)" },
      { kind: "fail", text: "ok  extra blue piece on the body          -> FAIL Unexpected difference  (117 ms)" },
      { kind: "fail", text: "ok  yellow part swapped for orange        -> FAIL Yellow piece 1  (145 ms)" },
      { kind: "out", text: "18/18 checks correct." },
    ],
  },
];

// The 15 test cases with a picture (tests/output). verdict and ms are the
// recorded test output; note is the reason the engine printed on the picture.
export const cases = [
  { img: "step2_case_00", group: "Good builds", label: "Golden build again", verdict: "PASS", ms: 118, note: "Everything matches the golden build." },
  { img: "step2_case_01", group: "Good builds", label: "Moved 6/-4 mm, rotated 5°", verdict: "PASS", ms: 108, note: "Everything matches the golden build." },
  { img: "step2_case_02", group: "Good builds", label: "Darker room, rotated -7°", verdict: "PASS", ms: 120, note: "Everything matches the golden build." },
  { img: "step2_case_03", group: "Good builds", label: "A hand covers one marker", verdict: "PASS", ms: 123, note: "Everything matches the golden build." },
  { img: "step2_case_04", group: "Defects", label: "Step not done", verdict: "FAIL", ms: 316, note: "All 4 pieces missing: each spot looks like the build before this step." },
  { img: "step2_case_05", group: "Defects", label: "Missing yellow part", verdict: "FAIL", ms: 144, note: "Yellow piece 2: missing, this spot looks like the build before this step." },
  { img: "step2_case_06", group: "Defects", label: "Missing black wing (black on red)", verdict: "FAIL", ms: 175, note: "Black piece 1: missing, this spot looks like the build before this step." },
  { img: "step2_case_07", group: "Defects", label: "Missing tail light", verdict: "FAIL", ms: 183, note: "Red piece 1: missing, this spot looks like the build before this step." },
  { img: "step2_case_08", group: "Defects", label: "Yellow part in the wrong spot", verdict: "FAIL", ms: 145, note: "Yellow piece 2: moved 2.5 studs left and 1.5 studs down." },
  { img: "step2_case_09", group: "Defects", label: "Extra blue piece", verdict: "FAIL", ms: 117, note: "Unexpected difference: something here doesn't match the golden build." },
  { img: "step2_case_10", group: "Defects", label: "Yellow swapped for orange", verdict: "FAIL", ms: 145, note: "Yellow piece 1: wrong color, looks orange, expected yellow." },
  { img: "step1_case_02", group: "Defects", label: "Missing front wheel", verdict: "FAIL", ms: 336, note: "Black piece 1: doesn't match the golden build." },
  { img: "step1_case_03", group: "Defects", label: "Cockpit built in red", verdict: "FAIL", ms: 213, note: "Black piece 2: wrong color, looks red, expected black." },
];

// tests/limits_test.py: 8 parts, each planted wrong 5 ways.
export const limits = {
  columns: ["Missing", "Moved 1 stud", "Wrong color", "Turned 90°", "Raised 1 plate"],
  rows: [
    ["Yellow light L", "y", "y", "y", "y", "n"],
    ["Yellow light R", "y", "y", "y", "y", "n"],
    ["Red plate on body", "y", "y", "y", "-", "n"],
    ["Black wing", "y", "y", "y", "y", "n"],
    ["Red side L", "y", "y", "y", "y", "n"],
    ["Black tile on body", "y", "y", "y", "y", "n"],
    ["Yellow stud on body", "y", "y", "y", "-", "n"],
    ["Red nose", "y", "y", "y", "-", "n"],
  ] as string[][],
  totals: ["8/8", "8/8", "8/8", "5/5", "0/8"],
};

export const results = [
  { test: "Step checks (lego.py test)", outcome: "18 of 18 correct", detail: "both steps taught right, 6 good builds pass, 9 defects caught with the right piece named, an empty mat refused" },
  { test: "Detection limits (8 parts, 5 errors each)", outcome: "29 of 29 caught", detail: "missing, moved one stud, wrong color, turned; 0 false alarms on 4 good builds" },
  { test: "Real photos (kit 30709, iPhone)", outcome: "12 inspections", detail: "138 to 231 ms per check; good/bad labels being collected for an accuracy figure" },
];

export const failures = [
  "A part raised by one plate (not pressed down) looks the same from above: 0 of 8 caught. It needs a second, angled camera.",
  "\"Find new pieces\" boxed 7 of 8 added parts in the limits test: a black wing lined up with the edges below it and had to be drawn by hand.",
  "Square parts (2x2) look the same turned, so their direction can't be checked from above.",
  "The figures above are simulated photos. Real-photo accuracy needs labeled inspections; 12 exist, none labeled yet.",
];

export const next = [
  "Add a second, angled iPhone over Wi-Fi to see height (raised parts).",
  "Tell a shifted part (moved from A to B) apart from a missing one in the message.",
  "Label real inspections and report accuracy on real photos.",
  "Train a model on the saved good/bad photos and compare it with the rule-based engine.",
  "Deploy it in the Lego lab in 2027 and publish the code on GitHub.",
];
