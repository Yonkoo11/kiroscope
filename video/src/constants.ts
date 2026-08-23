export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const PACING_MODE = "gap" as const;
export const PLAYBACK_RATE = 1;
export const SCENE_GAP = 45;
export const CROSSFADE = 15;

export const COLORS = {
  bg: "#07100f",
  bgDeep: "#030706",
  bgCard: "rgba(14, 25, 23, 0.88)",
  bgCardSoft: "rgba(14, 25, 23, 0.68)",
  glass: "rgba(6, 13, 12, 0.84)",
  accent: "#f5a623",
  accentBright: "#ffc45c",
  accentDim: "#9b6212",
  accentGlow: "rgba(245, 166, 35, 0.2)",
  green: "#55d6a7",
  greenGlow: "rgba(85, 214, 167, 0.2)",
  red: "#ff6b6b",
  redGlow: "rgba(255, 107, 107, 0.18)",
  cyan: "#6fd4dd",
  cyanGlow: "rgba(111, 212, 221, 0.18)",
  white: "#f5f1e8",
  offWhite: "#c9c2b4",
  muted: "#817c72",
  border: "rgba(245, 166, 35, 0.22)",
  borderSoft: "rgba(245, 241, 232, 0.12)",
  black: "#000000",
  shadow: "rgba(0, 0, 0, 0.5)",
  subtitle: "rgba(3, 7, 6, 0.86)",
} as const;

export const ORBS = [
  { baseX: 220, baseY: 190, size: 460, color: COLORS.accent, blur: 125, opacity: 0.1, speed: 0.006 },
  { baseX: 1640, baseY: 850, size: 520, color: COLORS.green, blur: 140, opacity: 0.08, speed: 0.005 },
  { baseX: 1080, baseY: 420, size: 420, color: COLORS.cyan, blur: 125, opacity: 0.055, speed: 0.008 },
] as const;

export const AUDIO_DURATIONS = {
  hook: 554,
  report: 698,
  replay: 946,
  workflow: 914,
  close: 413,
} as const;

export const SCENE_DURATIONS = {
  hook: AUDIO_DURATIONS.hook + SCENE_GAP,
  report: AUDIO_DURATIONS.report + SCENE_GAP,
  replay: AUDIO_DURATIONS.replay + SCENE_GAP,
  workflow: AUDIO_DURATIONS.workflow + SCENE_GAP,
  close: AUDIO_DURATIONS.close + 60,
} as const;

export const SCENE_ORDER = ["hook", "report", "replay", "workflow", "close"] as const;
export const TOTAL_FRAMES =
  Object.values(SCENE_DURATIONS).reduce((sum, duration) => sum + duration, 0) - CROSSFADE * (SCENE_ORDER.length - 1);

export const AUDIO_FILES = {
  hook: "audio/hook.mp3",
  report: "audio/report.mp3",
  replay: "audio/replay.mp3",
  workflow: "audio/workflow.mp3",
  close: "audio/close.mp3",
} as const;

export const ASSETS = {
  logo: "assets/logo.svg",
  logoRaster: "assets/logo.png",
  report: "assets/report-desktop.png",
} as const;

export const COPY = {
  product: "KiroScope",
  eyebrow: "CROSS-CLIENT CONFORMANCE EVIDENCE",
  tagline: "Prove Kiro works everywhere.",
  hook: {
    title: "Your Kiro project travels.",
    danger: "Its capabilities might not.",
    path: ["HOOK", "AGENT", "MCP"],
    result: ["AVAILABLE", "MISSING", "UNSUPPORTED"],
    seal: "REPLAYABLE PROOF",
  },
  report: {
    eyebrow: "01 / EVIDENCE REPORT",
    title: "Every break has a receipt.",
    browser: "dist/report/index.html",
    verdicts: [
      { count: "2", label: "WEB BREAKS", color: COLORS.red },
      { count: "1", label: "MOBILE BREAK", color: COLORS.accent },
      { count: "3/3", label: "REPLAYS IDENTICAL", color: COLORS.green },
    ],
    anatomy: ["committed path", "versioned rule", "official source", "remediation", "verdict hash"],
  },
  replay: {
    eyebrow: "02 / OFFLINE REPLAY",
    title: "Hashes are not enough.",
    terminalTitle: "kiroscope — real fixture run",
    terminal: [
      { text: "$ kiroscope scan fixtures/hook-on-web --surface web", tone: "prompt" },
      { text: "Evidence written: evidence.json", tone: "muted" },
      { text: "exit 2  incompatible critical check", tone: "red" },
      { text: "$ kiroscope replay evidence.json --json", tone: "prompt" },
      { text: '"status": "identical"', tone: "green" },
      { text: '"exitClassification": "incompatible"', tone: "accent" },
      { text: '"differences": []', tone: "green" },
    ],
    flow: ["CAPABILITY GRAPH", "RULE CATALOG", "RE-EVALUATE", "IDENTICAL"],
    boundary: "NO DISCOVERY  ·  NO NETWORK  ·  NO GLOBAL CONFIG",
  },
  workflow: {
    eyebrow: "03 / BUILT WITH KIRO",
    title: "Kiro is load-bearing.",
    nodes: [
      { label: "SPEC", detail: "requirements · design · tasks" },
      { label: "STEERING", detail: "evidence policy" },
      { label: "HOOK", detail: "real conformance gate" },
      { label: "REVIEWER", detail: "read-only explanation" },
      { label: "MCP", detail: "allowlisted official docs" },
    ],
    seal: "AUTHENTICATED KIRO CLI 2.19.1",
    gate: "PHASE 2  ·  5 / 5 PASS",
    qualifier: "Read-only asset review. No Web or Mobile execution claim.",
  },
  close: {
    stats: [
      { value: "3", label: "PLANTED BREAKS" },
      { value: "2", label: "VERSIONED CLIENTS" },
      { value: "1", label: "OFFLINE PROOF FORMAT" },
    ],
    proof: "PATH → RULE → SOURCE → FIX → HASH",
    hackathon: "READY, SPEC, SHIP · 2026",
  },
  social: {
    stat: "3 BREAKS",
    label: "2 CLIENTS · 1 REPLAYABLE PROOF",
    question: "Does your Kiro project survive the handoff?",
  },
} as const;

export const SUBTITLES = {
  hook: [
    {
      text: "A committed Kiro project can work perfectly in one client and quietly lose capabilities in the next.",
      start: 0,
      end: 199,
    },
    { text: "Hooks disappear. Agents stop loading. MCP tools become unavailable.", start: 199, end: 358 },
    {
      text: "KiroScope turns that risky handoff into evidence you can inspect, verify, and replay offline.",
      start: 358,
      end: 554,
    },
  ],
  report: [
    { text: "Here is the generated report, built from three independent fixture scans.", start: 0, end: 151 },
    { text: "Web exposes two concrete breaks: a project hook and an MCP configuration.", start: 151, end: 329 },
    { text: "Mobile exposes the third: a custom agent.", start: 329, end: 420 },
    { text: "Every verdict binds the committed path to a versioned client rule,", start: 420, end: 542 },
    { text: "an official Kiro source, a practical remediation, and a deterministic hash.", start: 542, end: 698 },
  ],
  replay: [
    { text: "The CLI reads only repository-scoped .kiro assets and refuses", start: 0, end: 158 },
    { text: "symlink escapes, global configuration, and repository-provided commands.", start: 158, end: 310 },
    { text: "An incompatible critical finding exits with code two,", start: 310, end: 422 },
    { text: "so CI cannot mistake it for success.", start: 422, end: 509 },
    { text: "Replay performs no repository discovery and no network access.", start: 511, end: 655 },
    { text: "It re-evaluates the bundled capability graph and rule catalog,", start: 655, end: 797 },
    { text: "catching semantic tampering even when someone recomputes the integrity hashes.", start: 797, end: 946 },
  ],
  workflow: [
    { text: "Kiro is load-bearing in the product and in the way it was built.", start: 0, end: 108 },
    { text: "Requirements define the invariants.", start: 108, end: 187 },
    { text: "Steering forbids unsupported execution claims.", start: 187, end: 293 },
    { text: "A conformance hook requests real gates.", start: 293, end: 377 },
    { text: "A read-only reviewer explains findings without changing verdicts,", start: 377, end: 497 },
    { text: "while a bounded MCP server exposes only allowlisted official documentation.", start: 497, end: 662 },
    { text: "An authenticated Kiro CLI review exercised those committed assets,", start: 662, end: 814 },
    { text: "and Phase Two now passes five out of five predicates.", start: 814, end: 914 },
  ],
  close: [
    { text: "Three planted incompatibilities.", start: 0, end: 70 },
    { text: "Two versioned clients.", start: 70, end: 118 },
    { text: "One evidence format that replays without trust.", start: 118, end: 230 },
    { text: "KiroScope proves what travels, what breaks, and exactly why.", start: 230, end: 353 },
    { text: "Prove Kiro works everywhere.", start: 353, end: 413 },
  ],
} as const;

export const SOCIAL_DURATION = 10 * FPS;
export const SOCIAL_W = 1080;
export const SOCIAL_H = 1920;
