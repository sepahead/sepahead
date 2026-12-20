// scripts/data.mjs
// Single source of truth for the profile's canonical lists. Each list lives here
// once; the generators render it AND scripts/section-titles.mjs derives the
// per-section "# N …" banner counts from these lengths, so adding/removing a
// project, repo, agent, stack or channel updates the count automatically (no second
// place to edit). Pure data: zero deps, no side effects (safe to import
// anywhere). CHANNELS is a plain count because the Elsewhere icons are hand-
// authored clickable markdown, not generated from here.

// Selected work is the canonical source for every public-facing surface:
// work-cards.mjs consumes the visual fields, while sync-selected-work.mjs uses
// the evidence-backed semantic fields for README accessibility text, the
// portfolio page, structured data, llms.txt and the sitemap. `featured: true`
// marks the six core projects highlighted in the CVs (four flagship systems
// plus the two 3D dataset pipelines); supporting tools render as compact rows
// below them. Keep `desc` within its card budget; `summary` is the full claim.
export const PROJECTS = [
  // --- Featured work (4 flagship systems + 2 published 3D dataset pipelines) ---
  {
    name: "engram", slug: "engram", featured: true,
    alternateName: "Engram Neural Modeling Labs",
    headline: "Evidence-linked neural modeling from papers",
    accent: "#48b2c4", light: "#1e5f74", grad: "#112832",
    hint: "#86d5e3", hintLight: "#1e5f74",
    phase: "research", repo: "sepahead/engram",
    desc: "Agentic system for neuroscientists: maps papers to NEST/NESTML, flags and deduces unknowns, self-heals.",
    stack: ["Agentic AI", "Agentic Workflows", "Knowledge Graphs"],
    summary: "Engram is a domain-specific agentic system for computational neuroscientists that turns neuroscience papers and equations into a knowledge graph and runnable NEST/NESTML models using an AI agent and custom harness with rubric-graded, budgeted closed-loop healing (re-extracting, regenerating, and recompiling failures). Instead of silently guessing missing parameters, it separates source facts from inferences, flags and deduces unknowns, and tracks model sources, simulation inputs, and results. An optional NCP controller links its biophysical and functional neural models to the CREBAIN embodied-agent simulation. The public repository remains a placeholder pending source publication; the source lives in the private Paper2Brain repository.",
    status: "Research prototype.",
    schemaType: "CreativeWork",
    languages: [],
    licenses: [],
  },
  {
    name: "pid-rs", slug: "pid-rs", featured: true,
    headline: "Verifiable Partial Information Decomposition in Rust",
    accent: "#34d399", light: "#047857", grad: "#06281d",
    stars: 15, repo: "sepahead/pid-rs",
    desc: "Safe-Rust and Python Partial Information Decomposition toolkit: exact signs, finite-sample bounds, assumption guards, Lean and SMT.",
    stack: ["Information Theory", "Formal Verification", "Rust & Python"],
    summary: "pid-rs is a theory-to-code safe-Rust PID estimation framework and library (pid-core / pid-runlog) with Python bindings for Partial Information Decomposition and mutual information, backed by 15 technical reports establishing 51 proved results (25 theorems, 16 propositions, 4 lemmas, 6 corollaries) covering lattice-order logical implication, log-score/Bayes-risk decomposition, sharp 5-pair sensor decision-reversal thresholds, support-change uniform continuity, dependent finite-sample estimation bounds, exact count-to-atom sign arithmetic, order-independent exact binary64 sums, and continuous/hyperbolic curved-space limits for neural coding, embodied agents, fault-tolerant multisensor systems, and decision analysis. It replaces fragile floating-point heuristics with exact arithmetic, explicit statistical-assumption guards (explaining withheld estimates rather than fabricating numbers), and Lean 4 + SMT (Z3, cvc5) proofs for selected results. Version 0.9.0 is the tagged GitHub-only source prerelease toward v1.0 RC; continuous and hyperbolic estimators remain opt-in and experimental.",
    status: "v0.9.0 GitHub-only source prerelease (v1.0 RC trajectory); continuous and hyperbolic estimators remain opt-in and experimental.",
    schemaType: "SoftwareSourceCode",
    languages: ["Rust", "Python"],
    licenses: ["MIT", "Apache-2.0"],
  },
  {
    name: "crebain", slug: "crebain", featured: true,
    alternateName: "Adaptive Response & Awareness System (ARAS)",
    headline: "Physical intelligence & 3D embodied-agent simulator",
    accent: "#8fa868", light: "#3f522a", grad: "#182112",
    stars: 23, repo: "sepahead/crebain",
    desc: "Standalone 3D embodied-agent simulator fusing Gaussian splats, meshes, and aligned camera, audio, and thermal sensor feeds.",
    stack: ["Physical Intelligence", "Gaussian Splatting", "Simulations"],
    summary: "CREBAIN is a standalone 3D simulator fusing Gaussian splats, meshes, and aligned camera, audio, and thermal sensor feeds for embodied-agent and physical-intelligence research. It scales multi-agent embodied fleets, enables closed-loop neural control, and branches rival controllers from one exact saved world state to compare them fairly. Optional NCP adapters connect it to Engram neural controllers, Prisoma experiment capture, and Galadriel sensor checks; scenes can load meshes from cobot-atlas and relief-atlas or Gaussian splats converted by Melkor.",
    status: "Research prototype.",
    schemaType: "SoftwareSourceCode",
    languages: ["Rust", "TypeScript"],
    licenses: ["MIT", "Apache-2.0"],
  },
  {
    name: "NCP", slug: "ncp", featured: true,
    alternateName: "Neuro-Cybernetic Protocol",
    headline: "Modular microsecond-latency lockstep simulation protocol",
    accent: "#fbbf24", light: "#b45309", grad: "#2b1e0d",
    stars: 16, repo: "sepahead/NCP",
    desc: "Neuro-Cybernetic Protocol for embodied agents: at-most-once steps, honest verdicts, authenticated frames, and verifiable transcripts.",
    stack: ["Distributed Systems", "Formal Verification", "Fault Tolerance"],
    summary: "Neuro-Cybernetic Protocol (NCP) is a modular, microsecond-latency lockstep protocol (9.9 µs median Rust, 52.4 µs Python) coupling independent simulators, neural controllers, sensor monitors, and experiment recorders while each keeps its own process and state. Unlike generic messaging transports (gRPC, ZeroMQ, Zenoh), it blocks duplicate steps, reports uncertain failure states honestly instead of guessing, verifies message integrity (SHA-256/HMAC), and creates hash-chained tamper-evident run records backed by 19 Lean 4 proofs over its owner model. Engram, CREBAIN, Prisoma, and Galadriel use the released ncp-local SDK (no application qualification claimed); Haldir speaks its own unreleased NCP interface. The next NCP release is prepared with Lean proofs over its owner model and tested Rust/Python SDKs.",
    status: "ncp-local SDK released; next NCP release prepared; Haldir interface unreleased.",
    schemaType: "SoftwareSourceCode",
    languages: ["Rust", "TypeScript", "Python", "C", "C++"],
    licenses: ["MIT", "Apache-2.0"],
  },
  {
    name: "cobot-atlas", slug: "cobot-atlas", featured: true,
    headline: "Synthetic 3D data pipeline & robot-manipulation dataset",
    accent: "#c084fc", light: "#6b21a8", grad: "#241733",
    dataset: true, stars: 6, repo: "sepahead/cobot-atlas",
    // Published Hugging Face dataset id; work-cards.mjs refreshes `downloads`
    // (ALL-TIME, not 30-day) from the public HF API on each run, `downloads`
    // here is the offline fallback (same pattern as `stars`). relief-atlas
    // gets its own `hf` once it is published on the Hub.
    hf: "torusprime/cobot-atlas", downloads: 3479,
    desc: "End-to-end Python synthetic 3D data generation pipeline and 2,023 MIT robot-manipulation meshes on Hugging Face.",
    stack: ["Synthetic Data", "Data Pipelines", "3D Meshes & Splats", "Embodied Agents / VLA", "Robotics"],
    summary: "cobot-atlas pairs an end-to-end Python synthetic 3D data generation pipeline with its published MIT dataset of 2,023 unique 3D objects (2,024 GLB files, 33.5 GB) for robot manipulation and Vision-Language-Action (VLA) benchmarking on Hugging Face (3,479+ all-time downloads) with citable Hugging Face and Zenodo DOIs.",
    status: "Public synthetic 3D generation pipeline and MIT dataset on Hugging Face with dataset and pipeline DOIs.",
    schemaType: "Dataset",
    languages: ["Python"],
    licenses: ["MIT"],
    externalLinks: [
      { label: "Hugging Face dataset", url: "https://huggingface.co/datasets/torusprime/cobot-atlas", kind: "dataset", schemaRelation: "sameAs" },
      { label: "HF DOI", url: "https://doi.org/10.57967/hf/9199", kind: "doi", identifier: "10.57967/hf/9199", schemaRelation: "sameAs" },
      { label: "Zenodo Dataset DOI", url: "https://doi.org/10.5281/zenodo.20707070", kind: "doi", identifier: "10.5281/zenodo.20707070", schemaRelation: "sameAs" },
      { label: "Pipeline DOI", url: "https://doi.org/10.5281/zenodo.20697491", kind: "doi", identifier: "10.5281/zenodo.20697491", schemaRelation: "isBasedOn" },
    ],
  },
  {
    name: "relief-atlas", slug: "relief-atlas", featured: true,
    headline: "Local/cloud synthetic 3D pipeline & disaster-relief asset manifest",
    accent: "#c084fc", light: "#6b21a8", grad: "#241733",
    dataset: true, stars: 3, repo: "sepahead/relief-atlas",
    desc: "Local/cloud synthetic 3D pipeline (10,079-item manifest): policy-screened, QA-gated disaster-relief meshes & Gaussian splats.",
    stack: ["Synthetic Data", "Data Pipelines", "3D Meshes & Splats", "Embodied Agents / VLA", "Robotics"],
    summary: "relief-atlas is a manifest-driven local and cloud synthetic 3D data generation pipeline (Qwen-Image-2.1 to TRELLIS.2 and cloud backends) spanning 10,079 planned disaster-relief, humanitarian-aid, and civil-protection items (9,509 default-eligible), with policy screening, automated quality assurance, hash-bound certification, and dual GLB mesh plus Gaussian splat (SPZ/SPLAT) export.",
    status: "Public manifest-driven synthetic 3D generation pipeline (10,079-item catalog, dual mesh and Gaussian-splat export); full asset publication in progress.",
    schemaType: "Dataset",
    languages: ["Python"],
    licenses: [],
  },
  // --- Supporting tools & specialized modules (compact rows below featured) ---
  {
    name: "prisoma", slug: "prisoma", featured: false,
    headline: "World-model experiment harness",
    accent: "#a78bfa", light: "#58488a", grad: "#241a44",
    phase: "research", repo: "sepahead/prisoma",
    desc: "Pre-registered exact-fork harness for world-model action forecasts and replay.",
    stack: ["Rust", "Python"],
    summary: "Prisoma is a research harness for pre-registered, action-conditioned experiments. Its exact-fork reference commits candidate actions and forecasts before outcomes, executes the selected action through Agent Bridge, restores branch labels from one saved state, and verifies replay. An optional CREBAIN adapter records canonical commands alongside original NCP exchanges and reconstructs sensor observations; the pinned pid-rs submodule supplies run-log validation and opt-in PID analysis on declared datasets. These software paths are separate from scientific validation.",
    status: "Research software. Version 0.9.0 source prerelease.",
    schemaType: "SoftwareSourceCode",
    languages: ["Rust", "Python"],
    licenses: ["MIT", "Apache-2.0"],
  },
  {
    name: "manwe", slug: "manwe", featured: false,
    headline: "Airspace-perception benchmark workbench",
    accent: "#38bdf8", light: "#0369a1", grad: "#08283a",
    stars: 6, repo: "sepahead/manwe",
    desc: "Benchmarks camera and audio airspace trackers on a clear numerical core.",
    stack: ["Python", "Rust"],
    summary: "Manwe benchmarks vision and audio airspace trackers, multi-camera geometry, and multi-target tracking from a transparent Python numerical core with Rust/Candle inference benchmarks, producing candidate perception outputs for simulators like CREBAIN.",
    status: "Alpha release v0.2.0-alpha.1.",
    schemaType: "SoftwareSourceCode",
    languages: ["Python", "Rust"],
    licenses: ["MIT"],
  },
  {
    name: "melkor", slug: "melkor", featured: false,
    headline: "Deterministic 3D Gaussian-splat pipelines, validation and conversion",
    accent: "#fb923c", light: "#7e5236", grad: "#2a1608",
    stars: 13, repo: "sepahead/melkor",
    desc: "3D Gaussian-splat pipelines: validates and converts scenes with loss logs.",
    stack: ["PLY/SPZ", "Inspection", "Provenance"],
    summary: "Melkor provides 3D Gaussian-splat pipelines that validate and perform deterministic 3D Gaussian Splatting (3DGS) conversion across PLY, SPZ and glTF into one canonical model. Its inspection reports surface field provenance, bounds and numeric hazards, plus every representational loss without altering source files. The current release candidate is source-only; no production binary is currently supported.",
    status: "Current release candidate is source-only; no production binary is currently supported.",
    schemaType: "SoftwareSourceCode",
    languages: ["C++", "Python", "JavaScript"],
    licenses: ["MIT"],
  },
  {
    name: "galadriel", slug: "galadriel", featured: false,
    alternateName: "Galadriel's Mirror",
    headline: "Advisory sensor-tampering monitor",
    accent: "#eab308", light: "#946616", grad: "#2c2208",
    stars: 8, repo: "sepahead/galadriel",
    desc: "Flags cross-sensor disagreement or tampering while holding zero control.",
    stack: ["Rust"],
    summary: "Galadriel is an optional Rust monitor that checks whether sensors agree over time and flags possible tampering or persistent anomalies. When evidence is thin, it says so instead of guessing a cause. Its NCP adapter only records assessments and holds zero command power; it uses pid-rs for information diagnostics.",
    status: "Research source. Record-only monitor.",
    schemaType: "SoftwareSourceCode",
    languages: ["Rust"],
    licenses: ["MIT", "Apache-2.0"],
  },
  {
    name: "cortexel", slug: "cortexel", featured: false,
    headline: "Checked scientific-figure generator",
    accent: "#c084fc", light: "#744c84", grad: "#2a1833",
    stars: 5, repo: "sepahead/cortexel",
    desc: "Agent-native scientific visualization library for computational neuroscientists.",
    stack: ["TS", "SVG", "JSON"],
    summary: "Cortexel is an unreleased TypeScript library and CLI for neural-simulation figures. It rejects ambiguous specifications, validates provenance, and emits deterministic SVGs alongside complete exact-value tables. Main is at 0.10.0-dev.0; v0.9.0 is the last tagged preview.",
    status: "Unreleased 0.10.0-dev.0; v0.9.0 is the last tagged preview; no registry package or DOI.",
    schemaType: "SoftwareSourceCode",
    languages: ["TypeScript"],
    licenses: ["MIT"],
  },
  {
    name: "haldir", slug: "haldir", featured: false,
    alternateName: "Haldir Gate",
    headline: "Experimental command safety checkpoint",
    accent: "#2dd4bf", light: "#0f766e", grad: "#042f2a",
    stars: 6, repo: "sepahead/haldir",
    desc: "Stops unauthorized or replayed actions until signed intent and rules pass.",
    stack: ["Rust"],
    summary: "Haldir Gate is an experimental safety checkpoint that stops unauthorized or replayed actions until signed intent and rules pass. Every requested command is checked one at a time against signed operator intent, active authority, trusted state, replay history, and deterministic safety rules before an audited approval is issued (not certified or airworthy).",
    status: "Experimental reference monitor. Not certified or airworthy.",
    schemaType: "SoftwareSourceCode",
    languages: ["Rust"],
    licenses: ["MIT", "Apache-2.0"],
  },
];

// "More repositories" public repos (repo-tree.mjs --sort activity order); the
// number of REPOS is the sub-header banner's "# N repos". `area` is the short
// note, `full` the long aria copy. `metric`/`count`/`repo` drive the live star/
// fork badge (refreshed on the 4h cron; `count` is the no-token fallback).
export const REPOS = [
  { name: "brojapid-activationfunctions", area: "v2.0.0 · BROJA-PID activation analysis (Zenodo)", full: "Standalone target-correct BROJA-PID analysis of binary contextual neural activation functions (v2.0.0, sole author Sepehr Mahmoudian, Zenodo doi:10.5281/zenodo.25132267)", repo: "sepahead/brojapid-activationfunctions", metric: "stars", count: 4 },
  { name: "mahmoudian-2020-rescience",    area: "ReScience C: info-theoretic transfer fn",          full: "ReScience C info-theoretic transfer-function analysis", repo: "sepahead/mahmoudian-2020-rescience", metric: "forks", count: 3 },
  { name: "nest-simulator",               area: "NEST simulator fork: orig. contributions",         full: "NEST simulator fork with original contributions" },
  { name: "relief-atlas",                 area: "10,079-item 3D mesh & splat pipeline",             full: "Manifest-driven local/cloud synthetic 3D data generation pipeline (10,079 planned items) for disaster-relief meshes and Gaussian splats" },
  { name: "silmaril-vision-studio",       area: "computer-vision studio & testbed",                 full: "computer-vision studio and testbed" },
];

// Agentic-stack roster (agents.mjs).
export const AGENTS = [
  { name: "Ghostty", role: "terminal",     note: "GPU-native" },
  { name: "herdr",   role: "multiplexer",  note: "agent herd" },
  { name: "OMP",     role: "lead harness", note: "turbocharged Pi · batteries-included", lead: true },
  { name: "Devin",   role: "harness",      note: "long-horizon" },
  { name: "Zed",     role: "editor",       note: "collaborative · IDE" },
];

// Toolbox category rails (toolbox-rails.mjs). `count` is the icon count for that
// row (kept in sync with the README icon row); the number of RAILS is the
// toolbox banner's "# N stacks".
export const RAILS = [
  { slug: "aiml",     label: "AI / ML",            count: 8, begin: "0s" },
  { slug: "backend",  label: "BACKEND &amp; SYSTEMS", count: 8, begin: "0.3s" },
  { slug: "cloud",    label: "CLOUD &amp; DEVOPS",     count: 8, begin: "0.6s" },
  { slug: "frontend", label: "FRONTEND &amp; WEB",     count: 7, begin: "0.9s" },
];

// Social channels, rendered as the self-hosted badge strip at the top of the
// profile (socials.mjs → assets/social-<slug>.svg, one clickable pill each).
// Single source of truth: `name` is the platform (used for aria + tooltip),
// `label` the username shown on the pill (neutral ink), `handle` the tooltip/aria
// detail, `accent` the platform's [dark, light] brand colour (drives the icon
// seat, glyph and hover glow), `glyph` the authentic monochrome brand mark as a
// 24×24 path (fill-rule evenodd punches the counters). `iconOnly` renders a
// compact icon-only pill for channels with no clean username (LinkedIn's handle
// carries a numeric suffix; Google Scholar is keyed by an opaque id). CHANNELS
// derives from the list so the count stays in sync everywhere it is referenced.
export const SOCIALS = [
  {
    slug: "linkedin",
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/sepehr-mahmoudian-99367516/",
    handle: "Sepehr Mahmoudian",
    iconOnly: true,
    accent: ["#4ba3e3", "#0a66c2"],
    glyph:
      "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z",
  },
  {
    slug: "scholar",
    name: "Google Scholar",
    href: "https://scholar.google.com/citations?user=t3PSg8kAAAAJ",
    handle: "Sepehr Mahmoudian",
    iconOnly: true,
    accent: ["#6c9bf0", "#3367d6"],
    glyph:
      "M5.242 13.769L0 9.5 12 0l12 9.5-5.242 4.269C17.548 11.249 14.978 9.5 12 9.5c-2.977 0-5.548 1.748-6.758 4.269zM12 10a7 7 0 1 0 0 14 7 7 0 0 0 0-14z",
  },
  {
    slug: "substack",
    name: "Substack",
    href: "https://substack.com/@torusprime",
    label: "@torusprime",
    handle: "@torusprime",
    accent: ["#ff7a45", "#e0561a"],
    glyph:
      "M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24L12 18.11 22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.08V0z",
  },
  {
    slug: "huggingface",
    name: "Hugging Face",
    href: "https://huggingface.co/torusprime",
    label: "@torusprime",
    handle: "@torusprime",
    accent: ["#ffd21e", "#c98a00"],
    glyph:
      "M12.025 1.13c-5.77 0-10.449 4.647-10.449 10.378 0 1.112.178 2.181.503 3.185.064-.222.203-.444.416-.577a.96.96 0 0 1 .524-.15c.293 0 .584.124.84.284.278.173.48.408.71.694.226.282.458.611.684.951v-.014c.017-.324.106-.622.264-.874s.403-.487.762-.543c.3-.047.596.06.787.203s.31.313.4.467c.15.257.212.468.233.542.01.026.653 1.552 1.657 2.54.616.605 1.01 1.223 1.082 1.912.055.537-.096 1.059-.38 1.572.637.121 1.294.187 1.967.187.657 0 1.298-.063 1.921-.178-.287-.517-.44-1.041-.384-1.581.07-.69.465-1.307 1.081-1.913 1.004-.987 1.647-2.513 1.657-2.539.021-.074.083-.285.233-.542.09-.154.208-.323.4-.467a1.08 1.08 0 0 1 .787-.203c.359.056.604.29.762.543s.247.55.265.874v.015c.225-.34.457-.67.683-.952.23-.286.432-.52.71-.694.257-.16.547-.284.84-.285a.97.97 0 0 1 .524.151c.228.143.373.388.43.625l.006.04a10.3 10.3 0 0 0 .534-3.273c0-5.731-4.678-10.378-10.449-10.378M8.327 6.583a1.5 1.5 0 0 1 .713.174 1.487 1.487 0 0 1 .617 2.013c-.183.343-.762-.214-1.102-.094-.38.134-.532.914-.917.71a1.487 1.487 0 0 1 .69-2.803m7.486 0a1.487 1.487 0 0 1 .689 2.803c-.385.204-.536-.576-.916-.71-.34-.12-.92.437-1.103.094a1.487 1.487 0 0 1 .617-2.013 1.5 1.5 0 0 1 .713-.174m-10.68 1.55a.96.96 0 1 1 0 1.921.96.96 0 0 1 0-1.92m13.838 0a.96.96 0 1 1 0 1.92.96.96 0 0 1 0-1.92M8.489 11.458c.588.01 1.965 1.157 3.572 1.164 1.607-.007 2.984-1.155 3.572-1.164.196-.003.305.12.305.454 0 .886-.424 2.328-1.563 3.202-.22-.756-1.396-1.366-1.63-1.32q-.011.001-.02.006l-.044.026-.01.008-.03.024q-.018.017-.035.036l-.032.04a1 1 0 0 0-.058.09l-.014.025q-.049.088-.11.19a1 1 0 0 1-.083.116 1.2 1.2 0 0 1-.173.18q-.035.029-.075.058a1.3 1.3 0 0 1-.251-.243 1 1 0 0 1-.076-.107c-.124-.193-.177-.363-.337-.444-.034-.016-.104-.008-.2.022q-.094.03-.216.087-.06.028-.125.063l-.13.074q-.067.04-.136.086a3 3 0 0 0-.135.096 3 3 0 0 0-.26.219 2 2 0 0 0-.12.121 2 2 0 0 0-.106.128l-.002.002a2 2 0 0 0-.09.132l-.001.001a1.2 1.2 0 0 0-.105.212q-.013.036-.024.073c-1.139-.875-1.563-2.317-1.563-3.203 0-.334.109-.457.305-.454m.836 10.354c.824-1.19.766-2.082-.365-3.194-1.13-1.112-1.789-2.738-1.789-2.738s-.246-.945-.806-.858-.97 1.499.202 2.362c1.173.864-.233 1.45-.685.64-.45-.812-1.683-2.896-2.322-3.295s-1.089-.175-.938.647 2.822 2.813 2.562 3.244-1.176-.506-1.176-.506-2.866-2.567-3.49-1.898.473 1.23 2.037 2.16c1.564.932 1.686 1.178 1.464 1.53s-3.675-2.511-4-1.297c-.323 1.214 3.524 1.567 3.287 2.405-.238.839-2.71-1.587-3.216-.642-.506.946 3.49 2.056 3.522 2.064 1.29.33 4.568 1.028 5.713-.624m5.349 0c-.824-1.19-.766-2.082.365-3.194 1.13-1.112 1.789-2.738 1.789-2.738s.246-.945.806-.858.97 1.499-.202 2.362c-1.173.864.233 1.45.685.64.451-.812 1.683-2.896 2.322-3.295s1.089-.175.938.647-2.822 2.813-2.562 3.244 1.176-.506 1.176-.506 2.866-2.567 3.49-1.898-.473 1.23-2.037 2.16c-1.564.932-1.686 1.178-1.464 1.53s3.675-2.511 4-1.297c.323 1.214-3.524 1.567-3.287 2.405.238.839 2.71-1.587 3.216-.642.506.946-3.49 2.056-3.522 2.064-1.29.33-4.568 1.028-5.713-.624",
  },
  {
    slug: "x",
    name: "X",
    href: "https://x.com/SepAhead",
    label: "@SepAhead",
    handle: "@SepAhead",
    accent: ["#e7e9ea", "#0f1419"],
    glyph:
      "M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z",
  },
];

// Count of social channels, derived from SOCIALS so it never drifts.
export const CHANNELS = SOCIALS.length;
